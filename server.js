const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Load configuration
let config;
try {
  const configData = JSON.parse(fs.readFileSync('./config.json', 'utf8'));
  // Trim all string values to remove any whitespace
  config = {
    merchantId: configData.merchantId.trim(),
    account: configData.account.trim(),
    sharedSecret: configData.sharedSecret.trim(),
    responseUrl: configData.responseUrl.trim(),
    sandboxUrl: configData.sandboxUrl.trim()
  };
} catch (error) {
  console.error('Error: config.json not found. Please copy config.json.example to config.json and add your credentials.');
  process.exit(1);
}

// Helper function to generate timestamp
function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

// Helper function to generate SHA1 hash
function generateSha1Hash(input) {
  return crypto.createHash('sha1').update(input).digest('hex');
}

// Helper function to generate HPP signature
function generateSignature(timestamp, merchantId, orderId, amount, currency, account = '') {
  // Step 1: timestamp.merchantid.orderid.amount.currency
  // Note: Some implementations may require account in the signature
  const step1 = `${timestamp}.${merchantId}.${orderId}.${amount}.${currency}`;
  console.log('Signature Step 1:', step1);
  const hash1 = generateSha1Hash(step1);
  console.log('Hash 1:', hash1);
  
  // Step 2: hash1.secret
  const step2 = `${hash1}.${config.sharedSecret}`;
  console.log('Signature Step 2:', step2);
  const hash2 = generateSha1Hash(step2);
  console.log('Final Hash:', hash2);
  
  return hash2;
}

// Helper function to verify response signature
function verifyResponseSignature(timestamp, merchantId, orderId, result, message, pasref, authcode) {
  const step1 = `${timestamp}.${merchantId}.${orderId}.${result}.${message}.${pasref}.${authcode}`;
  const hash1 = generateSha1Hash(step1);
  
  const step2 = `${hash1}.${config.sharedSecret}`;
  const hash2 = generateSha1Hash(step2);
  
  return hash2;
}

// Route: Home page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route: Generate HPP request
app.post('/generate-hpp', (req, res) => {
  const { amount, currency, cardHolderName, customerEmail } = req.body;
  
  // Generate unique order ID
  const orderId = `ORDER-${Date.now()}`;
  const timestamp = getTimestamp();
  
  // Generate signature
  const signature = generateSignature(
    timestamp,
    config.merchantId,
    orderId,
    amount,
    currency
  );
  
  // Debug logging
  console.log('=== HPP Request Debug ===');
  console.log('Timestamp:', timestamp);
  console.log('Merchant ID:', config.merchantId);
  console.log('Order ID:', orderId);
  console.log('Amount:', amount);
  console.log('Currency:', currency);
  console.log('Shared Secret:', config.sharedSecret);
  console.log('Generated Hash:', signature);
  console.log('======================');
  
  // Prepare HPP request parameters
  const hppData = {
    TIMESTAMP: timestamp,
    MERCHANT_ID: config.merchantId,
    ACCOUNT: config.account,
    ORDER_ID: orderId,
    AMOUNT: amount,
    CURRENCY: currency,
    AUTO_SETTLE_FLAG: '1',
    MERCHANT_RESPONSE_URL: config.responseUrl,
    HPP_VERSION: '2',
    SHA1HASH: signature,
    COMMENT1: 'Test Payment',
    COMMENT2: ''
  };
  
  // Optional fields
  if (cardHolderName) {
    hppData.CUST_NUM = cardHolderName;
  }
  
  if (customerEmail) {
    hppData.HPP_CUSTOMER_EMAIL = customerEmail;
  }
  
  res.json({
    success: true,
    hppUrl: config.sandboxUrl,
    hppData: hppData
  });
});

// Route: Handle HPP response
app.post('/response', (req, res) => {
  console.log('Received HPP Response:', req.body);
  
  const {
    TIMESTAMP,
    MERCHANT_ID,
    ORDER_ID,
    RESULT,
    MESSAGE,
    PASREF,
    AUTHCODE,
    SHA1HASH
  } = req.body;
  
  // Verify signature
  const expectedSignature = verifyResponseSignature(
    TIMESTAMP,
    MERCHANT_ID,
    ORDER_ID,
    RESULT,
    MESSAGE,
    PASREF || '',
    AUTHCODE || ''
  );
  
  const isValid = expectedSignature === SHA1HASH;
  
  // Redirect to result page with parameters
  const params = new URLSearchParams({
    result: RESULT,
    message: MESSAGE,
    orderId: ORDER_ID,
    authCode: AUTHCODE || '',
    pasRef: PASREF || '',
    valid: isValid.toString()
  });
  
  res.redirect(`/result.html?${params.toString()}`);
});

// Route: Handle HPP response (GET method for testing)
app.get('/response', (req, res) => {
  console.log('Received HPP Response (GET):', req.query);
  
  const {
    TIMESTAMP,
    MERCHANT_ID,
    ORDER_ID,
    RESULT,
    MESSAGE,
    PASREF,
    AUTHCODE,
    SHA1HASH
  } = req.query;
  
  // Verify signature
  const expectedSignature = verifyResponseSignature(
    TIMESTAMP,
    MERCHANT_ID,
    ORDER_ID,
    RESULT,
    MESSAGE,
    PASREF || '',
    AUTHCODE || ''
  );
  
  const isValid = expectedSignature === SHA1HASH;
  
  // Redirect to result page with parameters
  const params = new URLSearchParams({
    result: RESULT,
    message: MESSAGE,
    orderId: ORDER_ID,
    authCode: AUTHCODE || '',
    pasRef: PASREF || '',
    valid: isValid.toString()
  });
  
  res.redirect(`/result.html?${params.toString()}`);
});

// Start server
app.listen(PORT, () => {
  console.log(`Global Payments HPP Server running on http://localhost:${PORT}`);
  console.log(`Configuration loaded:`, {
    merchantId: config.merchantId,
    account: config.account,
    sandboxUrl: config.sandboxUrl
  });
});
