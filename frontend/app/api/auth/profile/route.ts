import { NextResponse } from 'next/server';
import { authenticatedFetch } from '@/lib/api';

export async function PUT(request: Request) {
  try {
    const { name, email } = await request.json();

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      name.trim().length < 2 ||
      !email.trim()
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
        name: name.trim(),
        email: email.trim(),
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
