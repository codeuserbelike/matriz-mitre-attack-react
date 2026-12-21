import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App — Matriz MITRE ATT&CK Banca & Playbooks SOC', () => {
  it('renderiza los KPIs, las 6 columnas de tácticas MITRE y los 8 repositorios vinculados', () => {
    render(<App />);

    expect(screen.getByText(/Matriz MITRE ATT&CK Banca & SOC/i)).toBeInTheDocument();
    expect(screen.getByTestId('active-coverage-percent')).toHaveTextContent('86%');
    expect(screen.getByTestId('weighted-coverage-percent')).toHaveTextContent('71%');

    expect(screen.getByRole('heading', { name: 'Reconnaissance' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Initial Access' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Persistence & PrivEsc' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Defense Evasion' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Credential Access' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Collection & C2' })).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /Abrir repositorio motor-reglas-siem-yaml/i }),
    ).toHaveAttribute('href', 'https://github.com/codeuserbelike/motor-reglas-siem-yaml');
    expect(
      screen.getByRole('link', { name: /Abrir repositorio escaner-dependencias-sbom/i }),
    ).toHaveAttribute('href', 'https://github.com/codeuserbelike/escaner-dependencias-sbom');
  });

  it('abre el panel de detalle y muestra el playbook SOC de 3 pasos al hacer clic en una técnica', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /T1110\.003/i }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Brute Force: Password Spraying/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Escenario de Amenaza Bancaria/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/1\. Contención/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/2\. Erradicación/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/3\. Recuperación/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/codeuserbelike\/motor-reglas-siem-yaml/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Cerrar panel de detalle/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('filtra la matriz por búsqueda en vivo y por estado de cobertura', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByLabelText(/Buscar técnica MITRE ATT&CK/i);
    await user.type(searchInput, 'T1486');

    expect(screen.getByText(/Data Encrypted for Impact/i)).toBeInTheDocument();
    expect(screen.queryByText(/Active Scanning/i)).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.click(screen.getByRole('button', { name: /Brecha \/ Roadmap/i }));

    expect(screen.getByText(/Data Encrypted for Impact/i)).toBeInTheDocument();
    expect(screen.getByText(/Application Layer Protocol: DNS/i)).toBeInTheDocument();
    expect(screen.queryByText(/Active Scanning/i)).not.toBeInTheDocument();
  });

  it('actualiza la cobertura en vivo al usar el Modo Simulación de Cobertura y permite restablecer', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId('active-coverage-percent')).toHaveTextContent('86%');
    expect(screen.getByTestId('weighted-coverage-percent')).toHaveTextContent('71%');

    await user.click(screen.getByRole('button', { name: /Modo Simulación de Cobertura/i }));

    const simGroup = screen.getByLabelText(/Simular cobertura para T1486/i);
    await user.click(within(simGroup).getByRole('button', { name: 'Cubierta' }));

    expect(screen.getByTestId('active-coverage-percent')).toHaveTextContent('93%');
    expect(screen.getByTestId('weighted-coverage-percent')).toHaveTextContent('79%');

    await user.click(screen.getByRole('button', { name: /Restablecer \(1\)/i }));

    expect(screen.getByTestId('active-coverage-percent')).toHaveTextContent('86%');
    expect(screen.getByTestId('weighted-coverage-percent')).toHaveTextContent('71%');
  });
});
