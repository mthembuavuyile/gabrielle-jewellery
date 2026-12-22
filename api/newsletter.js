/**
 * Vercel Serverless Function — Newsletter & Lead-Capture Opt-In.
 *
 * Integrations (activated automatically when env vars are set in Vercel):
 * 1. Shopify Admin GraphQL (`SHOPIFY_STORE_DOMAIN` + `SHOPIFY_ADMIN_TOKEN`):
 *    Creates or updates a Customer with `emailMarketingConsent: SUBSCRIBED`.
 * 2. Resend (`RESEND_API_KEY`):
 *    Sends an instant notification email to `NEWSLETTER_NOTIFY_EMAIL`.
 *
 * When credentials are not configured yet, simulates success gracefully so
 * the frontend flow can be tested end-to-end before connecting live accounts.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(value, maxLen = 120) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function normalizeInterests(interests) {
  if (!Array.isArray(interests)) return ['Monthly Private Dispatch'];
  const cleaned = interests
    .map((item) => sanitizeText(item, 60))
    .filter(Boolean)
    .slice(0, 6);
  return cleaned.length ? cleaned : ['Monthly Private Dispatch'];
}

async function syncToShopifyCustomer({ email, firstName, lastName, interests, source }) {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  const adminToken = process.env.SHOPIFY_ADMIN_TOKEN;
  const apiVersion = process.env.SHOPIFY_API_VERSION || '2025-01';

  if (!domain || !adminToken) {
    return { status: 'simulated', reason: 'SHOPIFY_ADMIN_TOKEN not configured' };
  }

  const endpoint = `https://${domain}/admin/api/${apiVersion}/graphql.json`;
  const headers = {
    'Content-Type': 'application/json',
    'X-Shopify-Access-Token': adminToken
  };

  const tags = Array.from(
    new Set(['newsletter', source || 'website', ...interests.map((i) => i.toLowerCase().replace(/\s+/g, '-'))])
  );

  const createMutation = `
    mutation customerCreate($input: CustomerInput!) {
      customerCreate(input: $input) {
        customer { id email }
        userErrors { field message }
      }
    }
  `;

  const input = {
    email,
    ...(firstName ? { firstName } : {}),
    ...(lastName ? { lastName } : {}),
    tags,
    emailMarketingConsent: {
      marketingState: 'SUBSCRIBED',
      marketingOptInLevel: 'SINGLE_OPT_IN',
      consentUpdatedAt: new Date().toISOString()
    }
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query: createMutation, variables: { input } })
  });

  if (!res.ok) {
    throw new Error(`Shopify Admin HTTP ${res.status}`);
  }

  const payload = await res.json();
  const userErrors = payload?.data?.customerCreate?.userErrors || [];

  // If customer already exists, update their marketing consent & tags
  const alreadyExists = userErrors.some((e) => /taken|already/i.test(e.message || ''));
  if (alreadyExists) {
    const lookupQuery = `
      query findCustomer($query: String!) {
        customers(first: 1, query: $query) {
          edges { node { id } }
        }
      }
    `;
    const lookupRes = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query: lookupQuery, variables: { query: `email:${email}` } })
    });
    const lookupJson = await lookupRes.json();
    const existingId = lookupJson?.data?.customers?.edges?.[0]?.node?.id;

    if (existingId) {
      const consentMutation = `
        mutation customerEmailMarketingConsentUpdate($input: CustomerEmailMarketingConsentUpdateInput!) {
          customerEmailMarketingConsentUpdate(input: $input) {
            customer { id }
            userErrors { field message }
          }
        }
      `;
      await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          query: consentMutation,
          variables: {
            input: {
              customerId: existingId,
              emailMarketingConsent: {
                marketingState: 'SUBSCRIBED',
                marketingOptInLevel: 'SINGLE_OPT_IN',
                consentUpdatedAt: new Date().toISOString()
              }
            }
          }
        })
      });
      return { status: 'live', customerId: existingId, updated: true };
    }
  }

  if (userErrors.length) {
    throw new Error(userErrors.map((e) => e.message).join('; '));
  }

  return {
    status: 'live',
    customerId: payload?.data?.customerCreate?.customer?.id || null
  };
}

async function sendResendNotification({ email, firstName, lastName, interests, source }) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.NEWSLETTER_NOTIFY_EMAIL || 'info@maisongabriellajewellery.com';
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Maison Gabriella <onboarding@resend.dev>';

  if (!apiKey) {
    return { status: 'simulated', reason: 'RESEND_API_KEY not configured' };
  }

  const fullName = [firstName, lastName].filter(Boolean).join(' ') || 'Not provided';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject: `New Private List Opt-In (${source || 'website'}): ${email}`,
      text: [
        'New Maison Gabriella Lead / Newsletter Opt-In',
        `Email: ${email}`,
        `Name: ${fullName}`,
        `Interests: ${interests.join(', ')}`,
        `Source: ${source || 'website'}`,
        `Time: ${new Date().toISOString()}`
      ].join('\n')
    })
  });

  if (!res.ok) {
    throw new Error(`Resend HTTP ${res.status}`);
  }

  const data = await res.json();
  return { status: 'live', messageId: data?.id || null };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const email = sanitizeText(body.email, 180).toLowerCase();
    const firstName = sanitizeText(body.firstName || body.name, 80);
    const lastName = sanitizeText(body.lastName || body.surname, 80);
    const interests = normalizeInterests(body.interests);
    const source = sanitizeText(body.source, 40) || 'pre-footer';

    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const [shopifyResult, resendResult] = await Promise.all([
      syncToShopifyCustomer({ email, firstName, lastName, interests, source }),
      sendResendNotification({ email, firstName, lastName, interests, source })
    ]);

    const simulated = shopifyResult.status === 'simulated' && resendResult.status === 'simulated';
    if (simulated) {
      console.info('[newsletter:simulated]', { email, firstName, lastName, interests, source });
    }

    return res.status(200).json({
      ok: true,
      simulated,
      providers: {
        shopify: shopifyResult,
        resend: resendResult
      },
      subscriber: {
        email,
        firstName,
        lastName,
        interests,
        source,
        registeredAt: new Date().toISOString()
      }
    });
  } catch (err) {
    console.error('Newsletter handler error:', err);
    return res.status(502).json({ error: 'Unable to complete registration right now.' });
  }
}
