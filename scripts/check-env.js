// Quick script to verify environment variables are loaded
// Run with: node scripts/check-env.js

require('dotenv').config({ path: '.env.local' });

const requiredVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'GOOGLE_API_KEY'
];

console.log('🔍 Checking environment variables...\n');

let allPresent = true;

requiredVars.forEach(varName => {
  const value = process.env[varName];
  if (value) {
    const displayValue = varName.includes('KEY') 
      ? `${value.substring(0, 20)}...` 
      : value;
    console.log(`✅ ${varName}: ${displayValue}`);
  } else {
    console.log(`❌ ${varName}: MISSING`);
    allPresent = false;
  }
});

console.log('\n' + (allPresent ? '✅ All environment variables are set!' : '❌ Some environment variables are missing!'));

