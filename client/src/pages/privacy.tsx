import Layout from "@/components/layout";

export default function Privacy() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-12">
        <h1 className="font-mono text-3xl font-bold text-primary mb-8">Privacy Policy</h1>
        
        <div className="prose prose-slate max-w-none space-y-6">
          <p className="text-muted-foreground">
            <strong>Last updated:</strong> December 2024
          </p>
          
          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed">
              Culture Field Guide collects information you provide directly, including your name, email address, and any observations or notes you enter into the Field Journal. We also collect usage data to improve the service.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">How We Use Your Information</h2>
            <p className="text-muted-foreground leading-relaxed">
              Your data is used to provide and improve the Culture Field Guide service, send daily prompts and notifications (if enabled), and communicate with you about your account. We never sell your personal information.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Data Security</h2>
            <p className="text-muted-foreground leading-relaxed">
              We implement industry-standard security measures to protect your data. Your journal entries and experiments are stored securely and encrypted in transit.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Your Rights</h2>
            <p className="text-muted-foreground leading-relaxed">
              You can access, update, or delete your personal data at any time through your account settings. To request complete data deletion, contact us at the email below.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xl font-bold text-primary">Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              For privacy-related questions, contact Jamie Notter at{" "}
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
