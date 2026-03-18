import { Group, Image, Stack, Text, Title } from '@mantine/core';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import logo from '../../assets/images/logo.svg';
import './auth.css';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="company-auth-page">
      <div className="company-auth-background" />
      <div className="company-auth-wave company-auth-wave--primary" />
      <div className="company-auth-wave company-auth-wave--secondary" />

      <div className="company-auth-shell">
        <div className="company-auth-card">
          <Stack gap={28}>
            <Group gap={16} align="center">
              <Image src={logo} alt="WCU Logo" w={120} fit="contain" />
              <Stack gap={0}>
                <Title order={3} className="company-auth-brand-title">
                  世界企业大学
                </Title>
                <Text size="sm" c="rgba(255,255,255,0.72)">
                  WORLD CORPORATE UNIVERSITY
                </Text>
              </Stack>
            </Group>

            <Stack gap={6}>
              <Title order={1} className="company-auth-title">
                {title}
              </Title>
              <Text className="company-auth-subtitle">{subtitle}</Text>
            </Stack>

            {children}

            <Group justify="flex-end" align="center" mt={8} className="company-auth-footer">
              {footer}
            </Group>
          </Stack>
        </div>
      </div>
    </div>
  );
}

export function AuthFooterLink(props: { label: string; to: string; text: string }) {
  return (
    <Group gap={10}>
      <Text c="rgba(255,255,255,0.72)">{props.label}</Text>
      <Text component={Link} to={props.to} className="company-auth-link">
        {props.text}
      </Text>
    </Group>
  );
}
