import { Body, Container, Head, Heading, Html, Link, Preview, Section, Text } from '@react-email/components';

interface AdminApplicationEmailProps {
  jobTitle: string;
  name: string;
  email: string;
  phone: string;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  submittedAt: string;
  adminUrl: string;
  /** e.g. "Application 7 of 20" */
  countLine?: string | null;
  /** Set when this application filled the cap and closed the job */
  closedJob?: boolean;
}

/** To CONTACT_EMAIL for each application. The CV stays in the admin (no attachment). */
export default function AdminApplicationEmail(props: AdminApplicationEmailProps) {
  const { jobTitle, name, email, phone, githubUrl, linkedinUrl, submittedAt, adminUrl, countLine, closedJob } = props;
  return (
    <Html>
      <Head />
      <Preview>
        New application: {jobTitle} - {name}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={content}>
            <Heading style={heading}>New application: {jobTitle}</Heading>
            {countLine && <Text style={muted}>{countLine}</Text>}
            {closedJob && (
              <Text style={notice}>This application reached the cap, so the job has closed and left the site.</Text>
            )}
            <Text style={row}>
              <strong>Name:</strong> {name}
            </Text>
            <Text style={row}>
              <strong>Email:</strong> <Link href={`mailto:${email}`}>{email}</Link>
            </Text>
            <Text style={row}>
              <strong>Phone:</strong> {phone}
            </Text>
            {githubUrl && (
              <Text style={row}>
                <strong>GitHub:</strong> <Link href={githubUrl}>{githubUrl}</Link>
              </Text>
            )}
            {linkedinUrl && (
              <Text style={row}>
                <strong>LinkedIn:</strong> <Link href={linkedinUrl}>{linkedinUrl}</Link>
              </Text>
            )}
            <Text style={muted}>Received {submittedAt}</Text>
            <Link href={adminUrl} style={button}>
              Open in admin (CV is there)
            </Link>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const main = { backgroundColor: '#f6f9fc', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' };
const container = { backgroundColor: '#ffffff', margin: '0 auto', maxWidth: '600px', borderRadius: '8px' };
const content = { padding: '32px 40px' };
const heading = { color: '#150F33', fontSize: '22px', fontWeight: 'bold', margin: '0 0 12px 0' };
const row = { color: '#374151', fontSize: '15px', margin: '6px 0' };
const muted = { color: '#6b7280', fontSize: '14px', margin: '8px 0 16px' };
const notice = { color: '#150F33', fontSize: '14px', backgroundColor: '#f0e6f0', padding: '10px 14px', borderRadius: '6px' };
const button = {
  display: 'inline-block',
  marginTop: '16px',
  backgroundColor: '#C496C4',
  color: '#150F33',
  padding: '12px 20px',
  borderRadius: '6px',
  fontWeight: 'bold',
  textDecoration: 'none',
};
