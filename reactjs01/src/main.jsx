import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthWrapper } from './context/auth.context.jsx';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <AuthWrapper>
        <App />
      </AuthWrapper>
    </Provider>
  </React.StrictMode>,
)