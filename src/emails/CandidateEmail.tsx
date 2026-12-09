import { Body, Container, Head, Hr, Html, Img, Preview, Section, Text } from '@react-email/components';

interface CandidateEmailProps {
  subject: string;
  /** Sanitised HTML with greeting and sign-off already in it (src/lib/hiring-templates.ts) */
  body: string;
  baseUrl?: string;
}

/** Pipeline emails to applicants: shortlist, interview, offer, rejection. */
export default function CandidateEmail({ subject, body, baseUrl = 'https://www.cosmobits.tech' }: CandidateEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>{subject}</Preview>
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
            <div style={message} dangerouslySetInnerHTML={{ __html: body }} />
          </Section>
          <Hr style={divider} />
          <Section style={footer}>
            <Text style={footerText}>
              CosmoBits Technologies · APA Arcade, Level 1, Hurlingham, Nairobi · +254 119 699 617 · hello@cosmobits.tech
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' };
const container = { backgroundColor: '#ffffff', margin: '0 auto', maxWidth: '600px', borderRadius: '8px', overflow: 'hidden' as const };
const header = { backgroundColor: '#150F33', padding: '28px 40px', textAlign: 'center' as const };
const content = { padding: '32px 40px 16px' };
const message = { color: '#374151', fontSize: '16px', lineHeight: '26px' };
const divider = { borderColor: '#e6ebf1', margin: '0' };
const footer = { padding: '18px 40px', backgroundColor: '#f8f6fc', textAlign: 'center' as const };
const footerText = { color: '#6b7280', fontSize: '13px', margin: '0' };
