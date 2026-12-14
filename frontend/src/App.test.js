import { render, screen } from '@testing-library/react';
import App from './App';

test('visitors see signup with a masked password field', async () => {
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Sign Up' })).toBeInTheDocument();
  expect(screen.getByPlaceholderText('Enter Password')).toHaveAttribute('type', 'password');
});
