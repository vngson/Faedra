import { beforeEach, describe, expect, it, vi } from 'vitest';

const lifecycle = vi.hoisted(() => ({
  signal: vi.fn(),
  action: null as null | ((previous: unknown, payload: FormData) => Promise<unknown>),
}));
vi.mock('react', () => ({
  useState: () => [false, lifecycle.signal],
  useEffect: vi.fn(),
  // Keep the page transition pending even after the server action resolves.
  useActionState: (action: typeof lifecycle.action) => {
    lifecycle.action = action;
    return [null, vi.fn(), true];
  },
}));
import { useDialogFormState } from './use-dialog-form-state';

beforeEach(() => { lifecycle.signal.mockClear(); lifecycle.action = null; });
describe('dialog completion independent of the page refresh', () => {
  it('closes only after save confirmation even while the page transition is pending', async () => {
    let complete!: (value: null) => void;
    const saved = new Promise<null>(resolve => { complete = resolve; });
    const form = useDialogFormState(() => saved, null);
    const submission = lifecycle.action!(null, new FormData());
    expect(form.pending).toBe(true);
    expect(lifecycle.signal).not.toHaveBeenCalled();
    complete(null);
    expect(await submission).toBeNull();
    expect(lifecycle.signal).toHaveBeenCalledExactlyOnceWith(true);
  });

  it.each([{ error: 'Không lưu được' }, { fieldErrors: { amount: ['Không hợp lệ'] } }])('keeps the dialog open for %j', async result => {
    useDialogFormState(() => result, null as typeof result | null);
    expect(await lifecycle.action!(null, new FormData())).toBe(result);
    expect(lifecycle.signal).toHaveBeenCalledExactlyOnceWith(false);
  });

  it('does not report success when the server action rejects', async () => {
    useDialogFormState(async () => { throw Error('Mất kết nối'); }, null);
    await expect(lifecycle.action!(null, new FormData())).rejects.toThrow('Mất kết nối');
    expect(lifecycle.signal).not.toHaveBeenCalled();
  });
});
