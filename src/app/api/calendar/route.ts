import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getAllVehicles, getAllBookings } from '@/lib/storage';

export async function GET(request: NextRequest) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(request.url);
    const vehicleType = searchParams.get('type') || 'all';

    let vehicles = getAllVehicles();
    if (vehicleType !== 'all') {
      vehicles = vehicles.filter((v) => v.type === vehicleType);
    }

    const bookings = getAllBookings().filter(
      (b) => b.status !== 'cancelled'
    );

    // Formater pour affichage calendrier timeline
    const timelineData = vehicles.map((v) => {
      const vehicleBookings = bookings.filter((b) => b.vehicleId === v.id);
      return {
        vehicle: v,
        bookings: vehicleBookings.map((b) => ({
          id: b.id,
          bookingNumber: b.bookingNumber,
          customerName: b.customerName,
          customerPhone: b.customerPhone,
          startDate: b.pickupDate,
          endDate: b.dropoffDate,
          pickupLocation: b.pickupLocation,
          status: b.status,
          totalPrice: b.totalPrice,
        })),
      };
    });

    return NextResponse.json({ success: true, timeline: timelineData });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
