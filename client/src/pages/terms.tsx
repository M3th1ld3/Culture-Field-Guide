import Layout from "@/components/layout";

export default function Terms() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-12">
        <h1 className="font-mono text-3xl font-bold text-primary mb-8">Terms of Use</h1>
        
        <div className="prose prose-slate max-w-none space-y-6">
          <p className="text-muted-foreground">
            <strong>Last updated:</strong> December 2024
          </p>
          
          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing or using Culture Field Guide, you agree to be bound by these Terms of Use. If you do not agree, please do not use the service.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Description of Service</h2>
            <p className="text-muted-foreground leading-relaxed">
              Culture Field Guide is a subscription-based tool designed to help individuals observe, experiment with, and improve their workplace culture. The methodologies and frameworks are based on the research of Jamie Notter.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Subscription and Billing</h2>
            <p className="text-muted-foreground leading-relaxed">
              Access to Culture Field Guide requires a paid subscription. Subscriptions are billed monthly ($19/month) or annually ($199/year). You may cancel your subscription at any time, and you will retain access until the end of your current billing period.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">User Responsibilities</h2>
            <p className="text-muted-foreground leading-relaxed">
              You are responsible for maintaining the confidentiality of your account and for all activities that occur under your account. The content you create (journal entries, experiments) remains yours.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">
              The Culture Field Guide platform, including its frameworks, methodologies, and content, is the intellectual property of Jamie Notter. You may use these tools for your personal workplace improvement but may not redistribute or resell them.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">
              Culture Field Guide is provided "as is" without warranties. We are not liable for any workplace outcomes resulting from your use of the tools and methodologies provided.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              For questions about these terms, contact Jamie Notter at{" "}
              <a href="https://jamienotter.com/#contact-jamie" target="_blank" rel="noopener noreferrer" className="text-primary underline hover:text-primary/80">
                jamienotter.com/#contact-jamie
              </a>
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
