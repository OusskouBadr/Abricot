import { NextResponse } from 'next/server';
import { authenticatedFetch } from '@/lib/api';

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export async function PUT(request: Request) {
  try {
    const { currentPassword, newPassword } = await request.json();

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !currentPassword ||
      !passwordPattern.test(newPassword)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Veuillez vérifier les mots de passe saisis.',
        },
        { status: 400 },
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Le nouveau mot de passe doit être différent de l'ancien.",
        },
        { status: 400 },
      );
    }

    const response = await authenticatedFetch('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    });

    const result = await response.json();

    return NextResponse.json(
      {
        success: response.ok && result.success === true,
        message: result.message || 'Impossible de modifier le mot de passe.',
      },
      { status: response.status },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Impossible de contacter le serveur.',
      },
      { status: 503 },
    );
  }
}
