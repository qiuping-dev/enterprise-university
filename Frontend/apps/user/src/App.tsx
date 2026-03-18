import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import '@mantine/notifications/styles.css';
import { AuthProvider } from './auth/AuthContext';
import router from './router';

function App() {
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const state = urlParams.get('state');
    const error = urlParams.get('error');
    if (state === 'logout') {
      localStorage.removeItem('user_token');
      localStorage.removeItem('user_user');
      localStorage.removeItem('user_userId');
      localStorage.removeItem('user_type_db');
      urlParams.delete('state');
      const query = urlParams.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    }
    if (error) {
      urlParams.delete('error');
      const query = urlParams.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    }
  }, []);

  return (
    <MantineProvider>
      <Notifications position="top-right"/>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </MantineProvider>
  );
}

export default App;
