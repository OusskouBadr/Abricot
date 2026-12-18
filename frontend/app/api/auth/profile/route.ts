import { NextResponse } from 'next/server';
import { authenticatedFetch } from '@/lib/api';

export async function PUT(request: Request) {
  try {
    const { name, email } = await request.json();

    // Validation des informations à modifier.
    if (
      (name === undefined && email === undefined) ||
      (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) ||
      (email !== undefined && (typeof email !== 'string' || !email.trim()))
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Veuillez vérifier vos informations.',
        },
        { status: 400 },
      );
    }

    const response = await authenticatedFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({
        ...(name !== undefined ? { name: name.trim() } : {}),
        ...(email !== undefined ? { email: email.trim() } : {}),
      }),
    });

    const result = await response.json();

    return NextResponse.json(
      {
        success: response.ok && result.success === true,
        message: result.message || 'Impossible de modifier le profil.',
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
