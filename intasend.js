"use strict";
const crypto = require("crypto");
const API_BASE = "https://api.intasend.com/api/v1";

function getConfig() {
  const publishableKey = String(process.env.INTASEND_PUBLISHABLE_KEY || "").trim();
  const secretKey = String(process.env.INTASEND_SECRET_KEY || "").trim();
  const webhookChallenge = String(process.env.INTASEND_WEBHOOK_CHALLENGE || "").trim();
  if (!publishableKey || !secretKey) throw new Error("IntaSend is not configured.");
  return { publishableKey, secretKey, webhookChallenge };
}
async function readJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(String(data?.detail || data?.message || data?.error || "IntaSend request failed.").slice(0, 300));
  return data;
}
async function createCheckout({ email, amount, apiRef, redirectUrl, firstName, lastName, country, address, city, state, zipcode }) {
  const config = getConfig();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const value = Math.round(Number(amount) * 100) / 100;
  const reference = String(apiRef || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error("A valid customer email is required.");
  if (!Number.isFinite(value) || value < 2) throw new Error("The minimum international checkout is USD 2.00.");
  if (!reference || reference.length > 140) throw new Error("A valid payment reference is required.");
  const body = { amount: value.toFixed(2), currency: "USD", email: normalizedEmail, api_ref: reference, unique_api_ref: true, redirect_url: String(redirectUrl || "") };
  if (firstName) body.first_name = String(firstName).slice(0, 45);
  if (lastName) body.last_name = String(lastName).slice(0, 45);
  if (country) body.country = String(country).slice(0, 2).toUpperCase();
  if (address) body.address = String(address).slice(0, 150);
  if (city) body.city = String(city).slice(0, 100);
  if (state) body.state = String(state).slice(0, 100);
  if (zipcode) body.zipcode = String(zipcode).slice(0, 20);
  const response = await fetch(API_BASE + "/checkout/", {
    method: "POST",
    headers: { "X-IntaSend-Public-API-Key": config.publishableKey, "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  const data = await readJson(response);
  const checkoutId = String(data.id || "").trim();
  const signature = String(data.signature || "").trim();
  const checkoutUrl = String(data.url || "").trim();
  if (!checkoutId || !signature || !/^https:\/\//i.test(checkoutUrl)) throw new Error("IntaSend did not return a valid hosted checkout.");
  return { checkoutId, signature, checkoutUrl, apiRef: reference, amount: value, currency: "USD" };
}
async function getCheckoutDetails(checkoutId, signature) {
  const id = String(checkoutId || "").trim(), sig = String(signature || "").trim();
  if (!id || !sig) throw new Error("Checkout ID and signature are required.");
  const response = await fetch(API_BASE + "/checkout/details/", {
    method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ checkout_id: id, signature: sig }), signal: AbortSignal.timeout(12000)
  });
  return readJson(response);
}
async function getPaymentStatus(invoiceId) {
  const config = getConfig(), id = String(invoiceId || "").trim();
  if (!id) throw new Error("An IntaSend invoice ID is required.");
  const response = await fetch(API_BASE + "/payment/status/", {
    method: "POST", headers: { "Authorization": "Bearer " + config.secretKey, "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ invoice_id: id }), signal: AbortSignal.timeout(12000)
  });
  const data = await readJson(response);
  return data.invoice || data;
}
function matchesExpectedPayment(invoice, expected) {
  const state = String(invoice?.state || invoice?.status || "").toUpperCase();
  const apiRef = String(invoice?.api_ref || invoice?.api_reference || "");
  const currency = String(invoice?.currency || "").toUpperCase();
  const amount = Number(invoice?.value ?? invoice?.amount);
  return (state === "COMPLETE" || invoice?.paid === true) && apiRef === String(expected.apiRef) && currency === "USD" &&
    Number.isFinite(amount) && Math.round(amount * 100) === Math.round(Number(expected.amount) * 100);
}
function challengeMatches(received) {
  const expected = getConfig().webhookChallenge, actual = String(received || "");
  if (!expected || !actual) return false;
  const a = Buffer.from(expected), b = Buffer.from(actual);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
module.exports = { createCheckout, getCheckoutDetails, getPaymentStatus, matchesExpectedPayment, challengeMatches };
