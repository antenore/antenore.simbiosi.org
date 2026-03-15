---
title: "Enhancing No-Comment with Email Encryption"
layout: post
permalink: /no-comment-encrypted/
tags:
- security
- privacy
- encryption
- no-comment
- gitlab
- aws
category: blog
author: antenore
description: How I implemented client-side email encryption for the No-Comment system
excerpt: "Client-side RSA encryption for comment emails using Web Crypto API, with AWS Lambda decryption pipeline."
keywords:
  - email encryption web crypto
  - rsa encryption javascript
  - comment system privacy
  - client side encryption
  - no-comment email
tech_entities:
  - Web Crypto API
  - RSA-OAEP
  - AWS Lambda
  - AWS Parameter Store
  - AWS SES
  - Node.js
original_research: true
code_density: high
donation_context: "Building client-side encryption for a static site comment system took significant research and testing. If this saved you from exposing your users' emails, consider a contribution."
donation_context_title: "Privacy Worth Supporting?"
---

> **UPDATE (August 2025)**: After the original No-Comment author added Akismet spam filtering, encrypted emails broke the spam detection. I've now contributed a solution that allows Akismet to work with encrypted emails while maintaining privacy. See the update section at the end of this post for details.

## Protecting User Privacy in Comment Systems

After implementing the [No-Comment system](/2025/03/07/no-comment-commenting/) for my blog, I identified a privacy concern: when users submit comments, their email addresses were visible in plain text in the GitLab merge requests. This meant that anyone with access to the repository could potentially see these email addresses.

No-Comment works similarly to Staticman - when a user submits a comment, it creates a merge request on GitLab with a JSON file containing the comment data. When I approve and merge the request, the comment appears on my blog. The problem was that the email field in this JSON was in clear text.

To solve this issue, I wanted to add an extra layer of security by encrypting email addresses before they even leave the user's browser, ensuring they remain protected throughout the entire workflow.

## The Hybrid Encryption Approach

I decided to implement a hybrid approach that combines client-side encryption with server-side decryption only when necessary. This approach offers several advantages:

1. **Only email addresses** are encrypted in the browser before submission, keeping names and comments in plain text for display
2. The encrypted email data is stored in GitLab, so even if someone gains access to the repository, they can't read the emails
3. Only I can decrypt the emails using a private key that's securely stored in AWS Parameter Store
4. No changes to the No-Comment server-side code were needed for the basic comment submission process

## Why Only Encrypt Email Addresses?

I made a deliberate choice to encrypt only the email field while leaving the commenter's name and message in plain text. This decision was based on several factors:

1. **Privacy Balance**: Email addresses are personally identifiable information that should be protected, while names (which could be pseudonyms) and comments are intended for public display
2. **Functionality**: Comments need to be readable in the GitLab repository for moderation and display on the blog
3. **Implementation Simplicity**: Focusing only on email encryption simplified the implementation
4. **Performance**: Encrypting only what's necessary keeps the system efficient

## How No-Comment Works with GitLab

To understand the encryption solution, it helps to understand the full workflow:

1. A user fills out the comment form on my blog with their name, email, and message
2. Before submission, the email is encrypted in their browser using my public RSA key
3. No-Comment receives the form data and creates a merge request on GitLab with a JSON file containing the comment data (with encrypted email)
4. I review the merge request and approve it if the comment is appropriate
5. When the merge request is merged, a GitLab webhook triggers my AWS Lambda function
6. The Lambda function decrypts the email using my private key and sends a notification to the commenter

This way, the email is never stored in plain text in the GitLab repository, protecting user privacy while still allowing for notifications.

## Architecture Overview

Here's a diagram of how the entire system works:

```mermaid
graph LR
    A[User Browser] -->|Encrypted Email + Plain Text Name/Comment| B[No-Comment]
    B -->|Create MR with JSON file| C[GitLab Repository]
    C -->|Merge Triggers Webhook| D[AWS Lambda]
    D -->|Get Private Key| E[AWS Parameter Store]
    E -->|Return Private Key| D
    D -->|Decrypt Email| D
    D -->|Send Notification| F[AWS SES]
    F -->|Email| G[User Email]
```

## Client-Side Implementation

For the client-side encryption, I chose to use the browser's native Web Crypto API, which provides robust cryptographic functions without requiring external libraries. Here's how I implemented it:

```javascript
document.addEventListener('DOMContentLoaded', function() {
  setupEncryption();
});

async function setupEncryption() {
  const form = document.getElementById('comment-form');
  if (!form) {
    console.error('Comment form not found');
    return;
  }

  console.log('Email encryption initialized');

  // RSA public key in PEM format
  const publicKeyPem = `-----BEGIN PUBLIC KEY-----
  MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEA1HkoughjOBPXuA7k5F8V
  [... key content abbreviated for security ...]  
  -----END PUBLIC KEY-----`;

  try {
    // Convert PEM to a format usable by Web Crypto API
    const publicKey = await importPublicKey(publicKeyPem);
    
    // Replace the form's submit event with our own handler
    form.addEventListener('submit', async function(event) {
      // Prevent the default form submission
      event.preventDefault();
      
      // Get ONLY the email field - name and message remain unencrypted
      const emailField = form.querySelector('input[name="fields[email]"]');
      if (!emailField || !emailField.value) {
        form.submit();
        return;
      }

      try {
        // Encrypt the email using Web Crypto API
        const encryptedBase64 = await encryptEmail(emailField.value, publicKey);
        
        // Replace the email value with the encrypted version
        emailField.value = encryptedBase64;
        
        // Submit the form with the encrypted email
        form.submit();
      } catch (error) {
        console.error('Error during encryption:', error);
        form.submit();
      }
    });
  } catch (error) {
    console.error('Error setting up encryption:', error);
  }
}

// Helper functions for Web Crypto API
async function importPublicKey(pem) {
  // Remove header, footer, and newlines to get the base64 encoded key
  const pemContents = pem.replace(/(-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----)/g, '')
                         .replace(/\s/g, '');
  
  // Convert base64 to ArrayBuffer
  const binaryDer = base64ToArrayBuffer(pemContents);
  
  // Import the key
  return window.crypto.subtle.importKey(
    'spki',
    binaryDer,
    {
      name: 'RSA-OAEP',
      hash: { name: 'SHA-256' }
    },
    false, // not extractable
    ['encrypt'] // can only be used for encryption
  );
}

async function encryptEmail(email, publicKey) {
  // Convert email string to ArrayBuffer
  const encoder = new TextEncoder();
  const data = encoder.encode(email);
  
  // Encrypt the data
  const encryptedData = await window.crypto.subtle.encrypt(
    { name: 'RSA-OAEP' },
    publicKey,
    data
  );
  
  // Convert encrypted ArrayBuffer to base64 string
  return arrayBufferToBase64(encryptedData);
}
```

This script is loaded only on pages with the comment form, and it intercepts the form submission to encrypt just the email address before sending it to the server. The name and comment fields remain untouched and are submitted as plain text.

By using the Web Crypto API instead of an external library, I've eliminated the need for additional dependencies and improved security by leveraging the browser's native cryptographic capabilities.

## GitLab Merge Request Format

When a user submits a comment, No-Comment creates a merge request on GitLab with a JSON file containing the comment data. With the encryption in place, the JSON looks something like this:

```json
{
  "_id": "14f77b55-a932-4be3-acf9-ddf4412046f7",
  "name": "John Doe",
  "email": "A4tB9C2dE5fG6hI7jK8lM9nO0pQ1rS2tU3vW4xY5z...",
  "message": "This is a great blog post!",
  "date": 1741359012
}
```

The email field contains the base64-encoded RSA-encrypted email address, which can only be decrypted with my private key.

## Server-Side Decryption with AWS Lambda

On the server side, I implemented an AWS Lambda function that's triggered by a GitLab webhook whenever a merge request is merged. This function decrypts the email address and sends a notification to the commenter.

I initially wrote the function in Python, but later migrated to JavaScript for better compatibility with Node.js runtime in AWS Lambda. Here's the core of the JavaScript Lambda function:

```javascript
async function decryptEmail(encryptedEmail) {
  try {
    console.log('Starting email decryption process');
    
    if (!encryptedEmail) {
      console.error('Error: encryptedEmail is null or undefined');
      return null;
    }
    
    // Get the RSA private key from AWS Parameter Store
    console.log('Retrieving private key from Parameter Store...');
    const ssmClient = new SSMClient();
    const getParameterCommand = new GetParameterCommand({
      Name: '/simbiosi.org/gitlab-webhook/rsa-private-key',
      WithDecryption: true
    });
    
    const response = await ssmClient.send(getParameterCommand);
    console.log('Private key retrieved successfully');
    const privateKeyPem = response.Parameter.Value;
    
    // Base64 decode the encrypted email
    console.log('Decoding base64 encrypted email...');
    let encryptedData;
    try {
      encryptedData = Buffer.from(encryptedEmail, 'base64');
    } catch (decodeError) {
      console.error(`Error decoding base64: ${decodeError.message}`);
      throw decodeError;
    }
    
    // Decrypt the email using Node.js crypto module
    console.log('Attempting to decrypt the email with private key...');
    let decryptedData;
    try {
      decryptedData = crypto.privateDecrypt(
        {
          key: privateKeyPem,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256'
        },
        encryptedData
      );
    } catch (decryptError) {
      // Try alternative padding as fallback
      console.log('Trying alternative padding (PKCS1) as fallback...');
      try {
        decryptedData = crypto.privateDecrypt(
          {
            key: privateKeyPem,
            padding: crypto.constants.RSA_PKCS1_PADDING
          },
          encryptedData
        );
      } catch (fallbackError) {
        throw decryptError; // Throw the original error
      }
    }
    
    // Return the decrypted email address as a string
    const result = decryptedData.toString('utf8');
    return result;
  } catch (error) {
    console.error(`Error in decryptEmail function: ${error.message}`);
    return null;
  }
}
```

The Lambda function is triggered by a GitLab webhook when a merge request is merged, extracts the encrypted email from the JSON payload, decrypts it, and then uses the decrypted email to send a notification to the commenter.

## Key Management

The security of this system relies on proper key management:

1. I generated a 4096-bit RSA key pair using OpenSSL
2. The public key is embedded in the client-side JavaScript
3. The private key is stored in AWS Parameter Store with encryption enabled
4. Only the Lambda function has permission to access the private key

This ensures that even if someone gains access to the GitLab repository or the Lambda function code, they can't decrypt the email addresses without the private key.

## Notification System

Once the email is decrypted, I use AWS SES to send notifications to commenters when their comments are approved and merged:

```javascript
async function sendNotificationEmail(email, name, message) {
  try {
    console.log(`Sending notification email to: ${email}`);
    const sesClient = new SESClient({ region: 'us-east-1' });
    
    // Customize your email content - in first person, signed by Antenore
    const subject = "Your comment has been approved and merged";
    const bodyText = `
    Hello ${name},
    
    I wanted to let you know that I've reviewed and approved your comment.
    It has been successfully merged into the main branch.
    
    Your original message: "${message}"
    
    Thank you for your contribution to https://antenore.simbiosi.org !
    
    Best regards,
    Antenore
    `;
    
    console.log('Preparing to send email via SES...');
    const sendEmailCommand = new SendEmailCommand({
      Source: "antenore@simbiosi.org",
      Destination: {
        ToAddresses: [email]
      },
      Message: {
        Subject: { Data: subject },
        Body: { Text: { Data: bodyText } }
      }
    });
    
    const response = await sesClient.send(sendEmailCommand);
    
    console.log(`Email sent! Message ID: ${response.MessageId}`);
    return true;
  } catch (error) {
    console.error(`Error sending email: ${error.message}`);
    console.error(`Error stack: ${error.stack}`);
    throw error;
  }
}
```

## Conclusion

By implementing client-side email encryption, I've solved the privacy issue with No-Comment where email addresses were visible in plain text in GitLab merge requests. This ensures that email addresses are never stored in plain text in the GitLab repository, while still allowing me to send notifications to commenters when their comments are approved.

The hybrid approach offers a good balance between security and functionality, and it was relatively easy to implement without changing the core No-Comment system. By encrypting only the email field and leaving the name and comment in plain text, I maintain the readability of comments while protecting the most sensitive information.

Using the browser's native Web Crypto API instead of external libraries provides better security, eliminates dependency issues, and leverages the optimized cryptographic implementations built into modern browsers.

The use of asymmetric encryption with a 4096-bit RSA key provides strong security, and storing the private key in AWS Parameter Store ensures that it's properly protected.

In a future post, I'll explore how to further enhance this system with additional security features and performance optimizations.

## Update: Making Encrypted Emails Work with Akismet (August 2025)

### The Problem

After implementing email encryption, I discovered an issue when the No-Comment author added Akismet spam filtering support. Akismet was receiving the encrypted email strings (base64-encoded RSA-encrypted data) instead of actual email addresses, which caused legitimate comments to be flagged as spam. The encrypted strings looked suspicious to Akismet's algorithms.

### The Solution

I contributed a feature to No-Comment that solves this problem elegantly:

1. **Temporary Decryption**: When Akismet is enabled and an RSA private key is configured, the worker temporarily decrypts the email in memory
2. **Spam Check**: The decrypted email is sent to Akismet for proper spam validation
3. **Privacy Preserved**: The encrypted email is still stored in the GitLab/GitHub merge request, maintaining privacy
4. **Optional Feature**: This is completely optional - it only activates if you configure the `RSA_PRIVATE_KEY` secret in Cloudflare

### Implementation Details

The solution adds:
- An RSA decryption module that uses the Web Crypto API
- Logic in the Akismet integration to detect and decrypt encrypted emails
- The private key is stored as a Cloudflare secret, never exposed in code or logs
- Backward compatibility - works with both encrypted and plain emails

### How to Enable

If you're using client-side email encryption with No-Comment:

1. Add your RSA private key as a Cloudflare secret:
   ```bash
   npx wrangler secret put RSA_PRIVATE_KEY
   ```
2. Paste your private key in PEM format when prompted
3. Deploy the updated worker

The system will automatically detect encrypted emails and decrypt them for Akismet while keeping them encrypted in your repository.

### Architecture Notes

My blog now spans an interesting architecture:
- **GitLab Pages**: Hosts the static blog
- **Cloudflare Workers**: Runs No-Comment for comment processing
- **AWS Parameter Store**: Stores the private key for the Lambda function that sends email notifications
- **Client-side encryption**: Protects email privacy from the moment of submission

This distributed approach provides defense in depth - even if one component is compromised, email addresses remain protected at other layers.

### Watch Out

Things that bit me during implementation:

- **The public key is in your HTML source.** Anyone can see it. That's by design (it's a public key), but if the corresponding private key is compromised, every email ever encrypted with it becomes readable. There's no key rotation mechanism: you'd need to generate a new keypair, update the HTML, and update the Worker secret. Past emails stay encrypted with the old key.

- **RSA-OAEP / PKCS1 fallback is a debugging nightmare.** The Lambda tries OAEP first, then falls back to PKCS1. If both fail, the error message doesn't tell you which padding was expected. If you're debugging decryption failures, check the exact Web Crypto API parameters in the client-side code first.

- **Web Crypto API isn't available everywhere.** Older browsers (IE11, Safari < 11) don't support it. The form still submits: emails just go through unencrypted. There's no user-facing indication that encryption failed. If privacy is critical, add a check and warn the user.

- **Akismet flags encrypted emails as spam.** This is the whole reason for the August 2025 update. The original implementation didn't account for spam filtering seeing base64 blobs instead of real email addresses. The fix (temporary decryption in the Worker for spam checking) works, but it means the private key must be available in the Cloudflare Worker, not just in Lambda.

- **Base64 overhead matters for long emails.** RSA-OAEP with a 4096-bit key can encrypt up to 446 bytes. Standard email addresses fit easily, but if someone enters a very long string in the email field, encryption fails silently and the form submits with truncated data.

### Contribution

This feature has been submitted as a pull request to the upstream No-Comment repository, making encrypted email support available to all users who need this privacy feature.