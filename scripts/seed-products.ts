import { getUncachableStripeClient } from '../server/stripeClient';

async function seedProducts() {
  console.log('Creating Culture Field Guide products in Stripe...');
  
  const stripe = await getUncachableStripeClient();

  // Check if products already exist
  const existingProducts = await stripe.products.search({ 
    query: "name:'Culture Field Guide'" 
  });
  
  if (existingProducts.data.length > 0) {
    console.log('Products already exist:');
    for (const product of existingProducts.data) {
      console.log(`- ${product.name} (${product.id})`);
      const prices = await stripe.prices.list({ product: product.id, active: true });
      for (const price of prices.data) {
        const interval = price.recurring?.interval || 'one-time';
        const amount = (price.unit_amount || 0) / 100;
        console.log(`  - $${amount}/${interval} (${price.id})`);
      }
    }
    return;
  }

  // Create the main product
  const product = await stripe.products.create({
    name: 'Culture Field Guide',
    description: 'Your practical companion for changing workplace culture from the inside. Daily prompts, field notes, and proven frameworks based on Jamie Notter\'s research.',
    metadata: {
      category: 'subscription',
      creator: 'Jamie Notter',
    },
  });
  console.log(`Created product: ${product.name} (${product.id})`);

  // Create monthly price ($19/month)
  const monthlyPrice = await stripe.prices.create({
    product: product.id,
    unit_amount: 1900, // $19.00 in cents
    currency: 'usd',
    recurring: { interval: 'month' },
    metadata: {
      plan: 'monthly',
      display_name: 'Monthly Plan',
    },
  });
  console.log(`Created monthly price: $19/month (${monthlyPrice.id})`);

  // Create annual price ($199/year)
  const annualPrice = await stripe.prices.create({
    product: product.id,
    unit_amount: 19900, // $199.00 in cents
    currency: 'usd',
    recurring: { interval: 'year' },
    metadata: {
      plan: 'annual',
      display_name: 'Annual Plan',
      savings: 'Save $29/year',
    },
  });
  console.log(`Created annual price: $199/year (${annualPrice.id})`);

  console.log('\nProducts created successfully!');
  console.log('\nPrice IDs to use in your app:');
  console.log(`Monthly: ${monthlyPrice.id}`);
  console.log(`Annual: ${annualPrice.id}`);
}

seedProducts()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error seeding products:', error);
    process.exit(1);
  });
