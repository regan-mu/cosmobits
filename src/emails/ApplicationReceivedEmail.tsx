import { Body, Container, Head, Heading, Hr, Html, Img, Preview, Section, Text } from '@react-email/components';

interface ApplicationReceivedEmailProps {
  name: string;
  jobTitle: string;
  baseUrl?: string;
}

/** To the applicant after a successful application. Promises nothing beyond what we know we'll do. */
export default function ApplicationReceivedEmail({
  name,
  jobTitle,
  baseUrl = 'https://www.cosmobits.tech',
}: ApplicationReceivedEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>We&apos;ve received your application for {jobTitle}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Img
              src={`${baseUrl}/cosmobits-technologies-logo.png`}
              width="200"
              height="60"
              alt="CosmoBits Technologies"
              style={{ margin: '0 auto' }}
            />
          </Section>
          <Section style={content}>
            <Heading style={heading}>Thanks, {name}</Heading>
            <Text style={paragraph}>
              We&apos;ve received your application for <strong>{jobTitle}</strong>, including your CV.
            </Text>
            <Text style={paragraph}>
              We read every application ourselves. If you&apos;re shortlisted, we&apos;ll email you to arrange a
              conversation.
            </Text>
            <Text style={paragraph}>
              We keep your application only to assess you for this role. To ask for your details to be deleted,
              reply to this email.
            </Text>
          </Section>
          <Hr style={divider} />
          <Section style={footer}>
            <Text style={footerText}>
              CosmoBits Technologies · APA Arcade, Level 1, Hurlingham, Nairobi · hello@cosmobits.tech
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' };
const container = { backgroundColor: '#ffffff', margin: '0 auto', maxWidth: '600px', borderRadius: '8px', overflow: 'hidden' as const };
const header = { backgroundColor: '#150F33', padding: '30px 40px', textAlign: 'center' as const };
const content = { padding: '36px 40px 12px' };
const heading = { color: '#150F33', fontSize: '24px', fontWeight: 'bold', margin: '0 0 20px 0' };
const paragraph = { color: '#374151', fontSize: '16px', lineHeight: '26px', margin: '0 0 18px 0' };
const divider = { borderColor: '#e6ebf1', margin: '0' };
const footer = { padding: '20px 40px', backgroundColor: '#f8f6fc', textAlign: 'center' as const };
const footerText = { color: '#6b7280', fontSize: '13px', margin: '0' };
