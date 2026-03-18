import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Paper, TextInput, PasswordInput, Button, Title, Text, Alert } from '@mantine/core';
import { useAuth } from '../../contexts/AuthContext';
import { Lock, User } from '@phosphor-icons/react';

export function Login() {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();

  // 如果已经登录，重定向到首页
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const { login } = useAuth();

  // 如果正在加载认证状态，显示加载中
  if (loading) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    
    if (!password.trim()) {
      setError('请输入密码');
      return;
    }

    setSubmitLoading(true);
    try {
      await login(username.trim(), password);
    } catch (err: any) {
      setError(err.message || '登录失败，请检查用户名和密码');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <Container size={420} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
      <Paper withBorder shadow="md" p={30} mt={30} radius="md" style={{ width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <Title order={2}>WCU管理系统</Title>
          <Text c="dimmed" size="sm" mt="xs">
            请使用管理员账号登录
          </Text>
        </div>

        {error && (
          <Alert color="red" mb="md" title="登录失败">
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextInput
            label="用户名"
            placeholder="请输入用户名"
            leftSection={<User size={16} />}
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            mb="md"
            disabled={submitLoading}
          />
          
          <PasswordInput
            label="密码"
            placeholder="请输入密码"
            leftSection={<Lock size={16} />}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            mb="xl"
            disabled={submitLoading}
          />

          <Button
            type="submit"
            fullWidth
            loading={submitLoading}
            disabled={submitLoading}
          >
            登录
          </Button>
        </form>
      </Paper>
    </Container>
  );
}

