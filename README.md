# rn-store-app

A small React Native (Expo) store: product list, cart, and a card checkout that uses Stripe in **test mode**. This is a portfolio sample with made-up products, not a live shop and not client work.

## What it shows
- Cart logic kept in plain functions (`cart.js`) so it is easy to test.
- Payment flow done the usual safe way: the app asks `server.js` to create a PaymentIntent, the server works out the price itself from its own price list, and the card details go straight from the app to Stripe.
- Sample mode: if the server has no Stripe key it skips the card step, so the whole flow can be clicked through without any account.

## Run it
```
npm install
node test.js                # cart and pricing tests, no network
node server.js              # payment server on :4242 (sample mode without a key)
npx expo start              # open in Expo Go
```
Test mode with Stripe:
```
STRIPE_SECRET_KEY=sk_test_xxx node server.js
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx EXPO_PUBLIC_API_URL=http://<your-lan-ip>:4242 npx expo start
```
Use test card `4242 4242 4242 4242`, any future date, any CVC. Only test keys belong here.

## Files
| File | Purpose |
| --- | --- |
| `App.js` | Screens: shop, cart, checkout, done |
| `cart.js` | Add, change quantity, total |
| `products.js` | Sample catalogue (prices in cents) |
| `api.js` | Calls the payment server |
| `server.js` | Node 18 server, no dependencies |
| `test.js` | Tests for cart and server pricing |
| `output.txt` | Output of a sample-mode server run |

## Status
The tests and the server were run locally (see `output.txt`). The app screens were written against the Expo SDK 51 and Stripe React Native APIs and have not been tested on a physical device or published to a store.
