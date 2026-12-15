import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CustomCursor from '../components/CustomCursor';

describe('CustomCursor component', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    document.body.classList.remove('custom-cursor');
  });

  test('does not activate on coarse/touch pointers', () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    render(<CustomCursor />);
    expect(document.body).not.toHaveClass('custom-cursor');
  });

  test('tracks pointer coordinates, interactive targets, and click recoil on fine pointers', () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    const { container, unmount } = render(<CustomCursor />);
    const reticle = container.querySelector('#reticle');

    expect(document.body).toHaveClass('custom-cursor');
    expect(reticle).toBeInTheDocument();

    const btn = document.createElement('button');
    document.body.appendChild(btn);

    fireEvent.mouseMove(btn, { clientX: 120, clientY: 240 });
    expect(reticle.style.left).toBe('120px');
    expect(reticle.style.top).toBe('240px');
    expect(reticle).toHaveClass('reticle--visible');
    expect(reticle).toHaveClass('reticle--target');

    fireEvent.mouseMove(document.body, { clientX: 50, clientY: 80 });
    expect(reticle).not.toHaveClass('reticle--target');

    fireEvent.pointerDown(window);
    expect(reticle).toHaveClass('reticle--pressed');
    fireEvent.pointerUp(window);
    expect(reticle).not.toHaveClass('reticle--pressed');

    btn.remove();
    unmount();
    expect(document.body).not.toHaveClass('custom-cursor');
  });
});
