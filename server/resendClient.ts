// Resend integration for sending transactional emails
import { Resend } from 'resend';

let connectionSettings: any;

async function getCredentials() {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  if (!connectionSettings || (!connectionSettings.settings.api_key)) {
    throw new Error('Resend not connected');
  }
  return {
    apiKey: connectionSettings.settings.api_key, 
    fromEmail: connectionSettings.settings.from_email
  };
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
export async function getResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail
  };
}

// Send notification email to Jamie about toolkit access requests
export async function sendToolkitRequestNotification(
  userEmail: string,
  itemId: string,
  itemTitle: string,
  itemType: string
) {
  console.log('Attempting to send email notification for toolkit request:', { userEmail, itemId, itemTitle, itemType });
  
  try {
    const { client, fromEmail } = await getResendClient();
    console.log('Resend client obtained, from email:', fromEmail);
    
    const result = await client.emails.send({
      from: fromEmail,
      to: 'jamie@jamienotter.com',
      subject: `[Culture Field Guide] ${itemType} Request: ${itemTitle}`,
      html: `
        <h2>New Toolkit Item Request</h2>
        <p>A subscriber has requested access to a toolkit item:</p>
        <ul>
          <li><strong>Item:</strong> ${itemTitle}</li>
          <li><strong>Type:</strong> ${itemType}</li>
          <li><strong>Item ID:</strong> ${itemId}</li>
          <li><strong>User Email:</strong> ${userEmail}</li>
        </ul>
        <p>Please follow up with this user to send them the requested content and explore upsell opportunities.</p>
        <hr>
        <p style="color: #666; font-size: 12px;">This notification was sent from Culture Field Guide.</p>
      `
    });
    
    console.log('Email sent successfully:', result);
    return { success: true };
  } catch (error) {
    console.error('Failed to send toolkit request notification:', error);
    throw error;
  }
}
