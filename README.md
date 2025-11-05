# Global Payments HPP Integration

A Node.js application that provides Hosted Payment Page (HPP) integration with Global Payments sandbox environment. This application allows you to easily test payment flows with your own sandbox credentials.

## Features

- 🔐 Secure HPP integration with signature generation and verification
- 💳 Support for multiple currencies (EUR, USD, GBP, CAD, AUD)
- 🎨 Clean, modern user interface
- ✅ Payment result page with detailed transaction information
- 🔒 Response signature verification
- 📝 Test card information included

## Prerequisites

- Node.js (version 14 or higher)
- npm or yarn
- Global Payments sandbox account credentials

## Installation

1. Clone or download this repository

2. Install dependencies:
```bash
npm install
```

3. Configure your credentials:
```bash
cp config.json.example config.json
```

4. Edit `config.json` and add your Global Payments sandbox credentials:
```json
{
  "merchantId": "YOUR_MERCHANT_ID",
  "account": "internet",
  "sharedSecret": "YOUR_SHARED_SECRET",
  "responseUrl": "http://localhost:3000/response",
  "sandboxUrl": "https://pay.sandbox.realexpayments.com/pay"
}
```

## Getting Your Sandbox Credentials

1. Sign up for a Global Payments sandbox account at: https://developer.globalpay.com/
2. Navigate to your merchant account settings
3. Locate your:
   - **Merchant ID**: Your unique merchant identifier
   - **Account**: Usually "internet" for HPP transactions
   - **Shared Secret**: Used for generating and verifying signatures

## Usage

1. Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

3. Fill in the payment form:
   - **Amount**: The payment amount (e.g., 10.00)
   - **Currency**: Select your preferred currency
   - **Cardholder Name**: (Optional) Customer name
   - **Customer Email**: (Optional) Customer email

4. Click "Proceed to Payment" to be redirected to the Global Payments HPP

5. Use test cards to complete the payment:
   - **Success**: 4263970000005262
   - **Declined**: 4000120000001154
   - **CVV**: 123
   - **Expiry**: Any future date

6. After payment, you'll be redirected back to the result page showing transaction details

## Project Structure

```
globalpayments-hpp/
├── server.js                  # Express server with HPP logic
├── package.json               # Node.js dependencies
├── config.json.example        # Example configuration file
├── config.json               # Your actual config (not in git)
├── public/
│   ├── index.html            # Payment form page
│   └── result.html           # Payment result page
└── README.md                 # This file
```

## How It Works

### Payment Flow

1. **User fills payment form** → Frontend collects payment details
2. **Backend generates HPP request** → Creates timestamp, order ID, and signature
3. **Redirect to HPP** → User is sent to Global Payments hosted page
4. **User completes payment** → Enters card details on secure HPP
5. **HPP returns to app** → Global Payments sends response with result
6. **Signature verification** → Backend verifies response authenticity
7. **Display result** → User sees payment outcome

### Signature Generation

The application uses SHA1 hash with your shared secret to:
- Sign outgoing HPP requests
- Verify incoming payment responses
- Ensure data integrity and authenticity

## Security Notes

⚠️ **Important Security Considerations:**

- Never commit `config.json` with real credentials to version control
- The shared secret must be kept confidential
- This example uses HTTP for local development - use HTTPS in production
- Always verify response signatures before processing payments
- Validate all input data before processing

## Configuration Options

### config.json Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `merchantId` | Your Global Payments merchant ID | `"MerchantId123"` |
| `account` | Sub-account for transactions | `"internet"` |
| `sharedSecret` | Secret key for signature generation | `"secret123"` |
| `responseUrl` | URL where HPP sends responses | `"http://localhost:3000/response"` |
| `sandboxUrl` | Global Payments HPP endpoint | `"https://pay.sandbox.realexpayments.com/pay"` |

## Test Cards

Use these test cards in the sandbox environment:

| Card Number | Result | CVV | Expiry |
|-------------|--------|-----|--------|
| 4263970000005262 | Successful | 123 | Any future date |
| 4000120000001154 | Declined | 123 | Any future date |

## API Endpoints

### POST /generate-hpp
Generates HPP request parameters with signature

**Request Body:**
```json
{
  "amount": "1000",
  "currency": "EUR",
  "cardHolderName": "John Doe",
  "customerEmail": "john@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "hppUrl": "https://pay.sandbox.realexpayments.com/pay",
  "hppData": {
    "TIMESTAMP": "20250105120000",
    "MERCHANT_ID": "...",
    "ORDER_ID": "ORDER-1234567890",
    ...
  }
}
```

### POST /response
Handles payment response from Global Payments HPP

## Troubleshooting

### Server won't start
- Ensure `config.json` exists and contains valid JSON
- Check that port 3000 is not already in use

### Signature verification fails
- Verify your shared secret is correct in `config.json`
- Ensure there are no extra spaces or line breaks in the secret
- Check that your merchant ID matches your sandbox account

### HPP redirect not working
- Confirm the `sandboxUrl` in config is correct
- Check browser console for JavaScript errors
- Verify network connectivity to sandbox

## Development

To modify the application:

1. Edit `server.js` for backend logic
2. Edit `public/index.html` for payment form UI
3. Edit `public/result.html` for result page UI
4. Use `npm run dev` for auto-reload during development

## Resources

- [Global Payments Developer Portal](https://developer.globalpay.com/)
- [HPP Integration Guide](https://developer.globalpay.com/#!/hpp)
- [API Documentation](https://developer.globalpay.com/api)

## License

MIT

## Support

For Global Payments API support, contact: developer@globalpay.com

For issues with this application, please check the troubleshooting section or review the code comments.
