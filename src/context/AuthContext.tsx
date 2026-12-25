import { createContext, useContext, useState, type ReactNode } from 'react';
import { hashAdminPasscode } from '../lib/passcode';
import { changeAdminPasscode, verifyAdminPasscode } from '../lib/catalogService';

interface AdminAuthContextValue {
  adminHash: string | null;
  isUnlocked: boolean;
  checking: boolean;
  unlockWithPasscode: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  lockAdmin: () => void;
  updateAdminPasscode: (nextPasscode: string) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<AdminAuthContextValue | null>(null);

// Held strictly in React memory (never localStorage or sessionStorage)
export function AuthProvider({ children }: { children: ReactNode }) {
  const [adminHash, setAdminHash] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const unlockWithPasscode = async (
    passcode: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    const trimmed = passcode.trim();
    if (!trimmed) return { ok: false, error: 'Please enter the admin passcode.' };

    setChecking(true);
    try {
      const candidateHash = await hashAdminPasscode(trimmed);
      const valid = await verifyAdminPasscode(candidateHash);
      if (valid) {
        setAdminHash(candidateHash);
        return { ok: true };
      }
      return { ok: false, error: 'Incorrect passcode. Please try again.' };
    } catch (error) {
      console.error('Passcode verification error:', error);
      return {
        ok: false,
        error: 'Could not verify passcode right now. Check your connection and try again.',
      };
    } finally {
      setChecking(false);
    }
  };

  const lockAdmin = () => {
    setAdminHash(null);
  };

  const updateAdminPasscode = async (
    nextPasscode: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!adminHash) return { ok: false, error: 'Please unlock the admin panel first.' };
    const trimmed = nextPasscode.trim();
    if (trimmed.length < 6) {
      return { ok: false, error: 'Choose a passcode with at least 6 characters.' };
    }

    try {
      const nextHash = await hashAdminPasscode(trimmed);
      await changeAdminPasscode(adminHash, nextHash);
      setAdminHash(nextHash);
      return { ok: true };
    } catch (error) {
      console.error('Passcode update error:', error);
      return {
        ok: false,
        error: 'Could not update the passcode. Please verify your current session and try again.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        adminHash,
        isUnlocked: Boolean(adminHash),
        checking,
        unlockWithPasscode,
        lockAdmin,
        updateAdminPasscode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
