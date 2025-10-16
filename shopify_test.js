import fetch from "node-fetch";
import { readFileSync } from 'fs';

// Load .env file manually
try {
  console.log('📁 Reading .env file...');
  const envContent = readFileSync('.env', 'utf8');
  console.log('📄 File content:', JSON.stringify(envContent));
  
  const envLines = envContent.split('\n');
  console.log('📝 Lines found:', envLines.length);
  
  envLines.forEach((line, index) => {
    console.log(`Line ${index}:`, JSON.stringify(line));
    const [key, value] = line.split('=');
    if (key && value) {
      console.log(`Setting ${key.trim()} = ${value.trim()}`);
      process.env[key.trim()] = value.trim();
    }
  });
} catch (error) {
  console.error('Error loading .env file:', error.message);
}

// Debug: Show what's loaded
console.log('🔍 Debug - Environment variables loaded:');
console.log('SHOPIFY_STORE_URL:', process.env.SHOPIFY_STORE_URL);
console.log('SHOPIFY_ADMIN_TOKEN:', process.env.SHOPIFY_ADMIN_TOKEN ? '***' + process.env.SHOPIFY_ADMIN_TOKEN.slice(-4) : 'undefined');

// Configuration - these will now load from .env file
const SHOPIFY_STORE_URL = process.env.SHOPIFY_STORE_URL;
const SHOPIFY_ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_TOKEN;

// Validate that environment variables are loaded
if (!SHOPIFY_STORE_URL || !SHOPIFY_ADMIN_TOKEN) {
  console.error('❌ Missing environment variables!');
  console.error('Make sure your .env file contains:');
  console.error('SHOPIFY_STORE_URL=your-store.myshopify.com');
  console.error('SHOPIFY_ADMIN_TOKEN=your-token');
  process.exit(1);
}

const query = `
{
  shop {
    name
    myshopifyDomain
    email
  }
}`;

console.log('Testing Shopify connection...');
console.log('Store URL:', SHOPIFY_STORE_URL);
console.log('Token (first 10 chars):', SHOPIFY_ADMIN_TOKEN.substring(0, 10) + '...');

try {
  const res = await fetch(`https://${SHOPIFY_STORE_URL}/admin/api/2025-07/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": SHOPIFY_ADMIN_TOKEN
    },
    body: JSON.stringify({ query })
  });

  console.log('Response status:', res.status);
  console.log('Response headers:', Object.fromEntries(res.headers.entries()));

  const data = await res.json();
  console.log('Response data:');
  console.log(JSON.stringify(data, null, 2));
  
  if (data.errors) {
    console.error('GraphQL Errors:', data.errors);
  }
  
} catch (error) {
  console.error('Connection error:', error.message);
}
