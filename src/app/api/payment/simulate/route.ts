import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { cardNumber, expiry, cvc, amount, bookingNumber } = await request.json();

    // Simulation de traitement sécurisé de passerelle de paiement (Stripe / Redsys)
    if (!cardNumber || !expiry || !cvc) {
      return NextResponse.json(
        { success: false, error: 'Coordonnées de carte bancaire incomplètes' },
        { status: 400 }
      );
    }

    // Validation simplifiée de test
    const sanitizedCard = cardNumber.replace(/\s+/g, '');
    if (sanitizedCard.length < 15) {
      return NextResponse.json(
        { success: false, error: 'Numéro de carte invalide' },
        { status: 400 }
      );
    }

    // Réponse de succès avec identifiant de transaction
    return NextResponse.json({
      success: true,
      transactionId: `txn_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`,
      status: 'succeeded',
      amount,
      bookingNumber,
      message: 'Paiement autorisé et confirmé avec succès',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
