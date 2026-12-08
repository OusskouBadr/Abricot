
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { message: 'Veuillez renseigner tous les champs.' },
        { status: 400 },
      );
    }

    // Envoi des identifiants au backend Abricot
    const response = await fetch(`${process.env.API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });

    const result = await response.json();

    // Gestion des erreurs du backend
    if (!response.ok) {
      return NextResponse.json(
        {
          message: result.message || 'Impossible de se connecter.',
        },
        { status: response.status },
      );
    }

    const token = result.data?.token;

    if (!result.success || typeof token !== 'string' || !token) {
      return NextResponse.json(
        { message: 'Réponse invalide du serveur.' },
        { status: 502 },
      );
    }

    // Création de la réponse sans exposer le JWT
    const nextResponse = NextResponse.json({
      success: true,
      message: 'Connexion réussie',
    });

    // Stockage sécurisé du JWT
    nextResponse.cookies.set('abricot_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return nextResponse;
  } catch {
    return NextResponse.json(
      {
        message: 'Le serveur est indisponible. Veuillez réessayer.',
      },
      { status: 503 },
    );
  }
}
