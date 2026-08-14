import { useState, useEffect, useMemo } from 'react';
import { useRouter } from '@/contexts/RouterContext';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useTrains, useStations } from '@/hooks/useData';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/Button';
import { Card, Badge, Input, Select } from '@/components/ui/Field';
import { TrainTypeBadge } from '@/components/TrainType';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  UserPlus,
  Trash2,
  Clock,
  CreditCard,
  Lock,
  CheckCircle2,
  Loader2,
  Ticket,
  Download,
  TrainFront,
  ShieldCheck,
} from 'lucide-react';
import type { Train, Passenger, Booking } from '@/types';
import { QUOTAS, BERTH_PREFERENCES, type Quota } from '@/types';
import { formatDuration, formatINR, formatDate, formatDateLong, calcFare, generatePnr, generateBerth, stationByCode } from '@/lib/utils';

const STEPS = ['Passengers', 'Review', 'Payment', 'Done'] as const;

export function BookingPage() {
  const { params, navigate } = useRouter();
  const { user } = useAuth();
  const { notify } = useToast();
  const { trains } = useTrains();
  const { stations } = useStations();

  const trainNumber = params.train;
  const from = params.from;
  const to = params.to;
  const date = params.date;

  const train = trains.find((t) => t.number === trainNumber);
  const [step, setStep] = useState(0);
  const [classCode, setClassCode] = useState('');
  const [quota, setQuota] = useState<Quota>('General');
  const [passengers, setPassengers] = useState<Passenger[]>([{ name: '', age: 30, gender: 'Male', berth_pref: 'No Preference', status: 'Waitlist', berth: null }]);
  const [paying, setPaying] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [contactEmail, setContactEmail] = useState(user?.email ?? '');

  useEffect(() => {
    if (train && train.classes.length && !classCode) setClassCode(train.classes[0].code);
  }, [train, classCode]);

  const cls = useMemo(() => train?.classes.find((c) => c.code === classCode), [train, classCode]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <Lock className="w-10 h-10 text-muted mx-auto mb-3" />
        <h2 className="font-display font-bold text-lg" style={{ color: 'var(--text)' }}>Sign in to book</h2>
        <p className="text-sm text-soft mt-1">You need an account to complete a booking.</p>
        <Button className="mt-4" onClick={() => navigate('/login')}>Sign in</Button>
      </div>
    );
  }

  if (!train || !from || !to || !date) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-soft">Booking details missing. Please search for a train first.</p>
        <Button className="mt-4" onClick={() => navigate('/search')}>Search trains</Button>
      </div>
    );
  }

  const fromStation = stationByCode(stations, from);
  const toStation = stationByCode(stations, to);
  const reverse = train.source_code === to && train.dest_code === from;
  const depTime = reverse ? train.arr_time : train.dep_time;

  const farePerPax = cls ? cls.fare : 0;
  const totalFare = calcFare(farePerPax, quota, passengers.length);
  const availability = cls?.available ?? 0;
  const willConfirm = passengers.length <= availability;

  const updatePassenger = (i: number, patch: Partial<Passenger>) => {
    setPassengers((ps) => ps.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  };
  const addPassenger = () => {
    if (passengers.length >= 6) { notify('Maximum 6 passengers per booking', 'error'); return; }
    setPassengers((ps) => [...ps, { name: '', age: 30, gender: 'Male', berth_pref: 'No Preference', status: 'Waitlist', berth: null }]);
  };
  const removePassenger = (i: number) => setPassengers((ps) => ps.filter((_, idx) => idx !== i));

  const validPassengers = passengers.every((p) => p.name.trim() && p.age > 0 && p.age < 150);

  const goReview = () => {
    if (!validPassengers) { notify('Please complete all passenger details', 'error'); return; }
    setStep(1);
  };

  const goPayment = () => setStep(2);

  const completePayment = async () => {
    setPaying(true);
    // Simulate payment processing
    await new Promise((r) => setTimeout(r, 1800));

    const status: Passenger['status'] = willConfirm ? 'Confirmed' : 'Waitlist';
    const finalPax = passengers.map((p) => ({
      ...p,
      status,
      berth: status === 'Confirmed' ? generateBerth() : null,
    }));

    const pnr = generatePnr();
    const newBooking = {
      pnr,
      train_number: train.number,
      train_name: train.name,
      from_code: from,
      to_code: to,
      travel_date: date,
      class_code: classCode,
      quota,
      passengers: finalPax,
      total_fare: totalFare,
      status: status === 'Confirmed' ? 'Confirmed' : 'Waitlist',
      payment_status: 'Paid',
    };

    const { data, error } = await supabase.from('bookings').insert(newBooking).select().single();
    setPaying(false);
    if (error || !data) {
      notify('Booking failed: ' + (error?.message ?? 'unknown error'), 'error');
      return;
    }
    setBooking(data as Booking);
    setStep(3);
    notify('Booking confirmed!', 'success');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate(`/search?from=${from}&to=${to}&date=${date}`)} className="text-sm text-soft hover:text-rail-600 flex items-center gap-1 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to results
      </button>

      {/* Stepper */}
      <div className="flex items-center gap-1 mb-6">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`flex items-center gap-2 ${i <= step ? '' : 'opacity-50'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition ${
                i < step ? 'bg-emerald-500 text-white' : i === step ? 'gradient-rail text-white' : 'surface text-muted'
              }`}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-sm font-semibold hidden sm:block ${i === step ? 'text-rail-600 dark:text-rail-400' : 'text-soft'}`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < step ? 'bg-emerald-500' : 'bg-app'}`} style={{ background: i < step ? '#10b981' : 'var(--border)' }} />}
          </div>
        ))}
      </div>

      {/* Trip summary bar */}
      <Card className="p-4 mb-5">
        <div className="flex items-center gap-3 flex-wrap">
          <TrainFront className="w-5 h-5 text-rail-500" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold" style={{ color: 'var(--text)' }}>{train.number}</span>
              <TrainTypeBadge type={train.type} />
            </div>
            <p className="text-sm text-soft">{train.name}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>{fromStation?.code} → {toStation?.code}</p>
            <p className="text-xs text-muted">{formatDateLong(date)} · {depTime}</p>
          </div>
        </div>
      </Card>

      {/* Step 0: Passengers */}
      {step === 0 && (
        <Card className="p-6 animate-fade">
          <div className="grid sm:grid-cols-2 gap-4 mb-5">
            <Select label="Travel class" value={classCode} onChange={(e) => setClassCode(e.target.value)}>
              {train.classes.map((c) => <option key={c.code} value={c.code}>{c.name} — {formatINR(c.fare)}</option>)}
            </Select>
            <Select label="Quota" value={quota} onChange={(e) => setQuota(e.target.value as Quota)}>
              {QUOTAS.map((q) => <option key={q} value={q}>{q}</option>)}
            </Select>
          </div>

          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold" style={{ color: 'var(--text)' }}>Passenger details</h3>
            <span className={`text-xs font-semibold ${willConfirm ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
              {willConfirm ? `${passengers.length} of ${availability} seats — will confirm` : `Only ${availability} seats — waitlist likely`}
            </span>
          </div>

          <div className="space-y-3">
            {passengers.map((p, i) => (
              <div key={i} className="surface-soft rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-muted uppercase tracking-wider">Passenger {i + 1}</span>
                  {passengers.length > 1 && (
                    <button onClick={() => removePassenger(i)} className="text-red-500 hover:bg-red-500/10 p-1 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <Input label="Full name" placeholder="Name" value={p.name} onChange={(e) => updatePassenger(i, { name: e.target.value })} />
                  <Input label="Age" type="number" min={1} max={149} value={p.age} onChange={(e) => updatePassenger(i, { age: Number(e.target.value) })} />
                  <Select label="Gender" value={p.gender} onChange={(e) => updatePassenger(i, { gender: e.target.value as Passenger['gender'] })}>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </Select>
                  <Select label="Berth preference" value={p.berth_pref} onChange={(e) => updatePassenger(i, { berth_pref: e.target.value as Passenger['berth_pref'] })}>
                    {BERTH_PREFERENCES.map((b) => <option key={b} value={b}>{b}</option>)}
                  </Select>
                </div>
              </div>
            ))}
          </div>

          <button onClick={addPassenger} className="mt-3 text-sm font-semibold text-rail-600 dark:text-rail-400 flex items-center gap-1.5 hover:underline">
            <UserPlus className="w-4 h-4" /> Add passenger
          </button>

          <Input label="Contact email (for ticket)" type="email" className="mt-5" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />

          <div className="mt-6 flex items-center justify-between">
            <div>
              <span className="text-xs text-muted">Total fare · {passengers.length} pax · {quota}</span>
              <div className="font-display text-2xl font-extrabold text-rail-600 dark:text-rail-400">{formatINR(totalFare)}</div>
            </div>
            <Button size="lg" onClick={goReview} disabled={!validPassengers}>
              Review <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 1: Review */}
      {step === 1 && (
        <Card className="p-6 animate-fade">
          <h3 className="font-display font-bold text-lg mb-4" style={{ color: 'var(--text)' }}>Review your booking</h3>
          <div className="space-y-4">
            <Row label="Train">{train.number} — {train.name}</Row>
            <Row label="Route">{fromStation?.name} → {toStation?.name}</Row>
            <Row label="Date">{formatDateLong(date)}</Row>
            <Row label="Class">{cls?.name} ({classCode})</Row>
            <Row label="Quota">{quota}</Row>
            <Row label="Duration">{formatDuration(train.duration_min)}</Row>

            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Passengers</p>
              <div className="space-y-2">
                {passengers.map((p, i) => (
                  <div key={i} className="surface-soft rounded-lg px-3 py-2 text-sm flex justify-between">
                    <span style={{ color: 'var(--text)' }}>{p.name} · {p.age} · {p.gender}</span>
                    <span className="text-muted">{p.berth_pref}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <div className="flex justify-between text-sm text-soft"><span>Base fare × {passengers.length}</span><span>{formatINR(farePerPax * passengers.length)}</span></div>
              <div className="flex justify-between text-sm text-soft"><span>Quota adjustment ({quota})</span><span>{formatINR(totalFare - farePerPax * passengers.length)}</span></div>
              <div className="flex justify-between font-display font-extrabold text-lg mt-2" style={{ color: 'var(--text)' }}><span>Total</span><span className="text-rail-600 dark:text-rail-400">{formatINR(totalFare)}</span></div>
            </div>
          </div>

          <div className="mt-6 flex justify-between gap-3">
            <Button variant="outline" onClick={() => setStep(0)}><ArrowLeft className="w-4 h-4" /> Back</Button>
            <Button size="lg" onClick={goPayment}>Proceed to pay <ArrowRight className="w-4 h-4" /></Button>
          </div>
        </Card>
      )}

      {/* Step 2: Payment */}
      {step === 2 && (
        <Card className="p-6 animate-fade">
          <h3 className="font-display font-bold text-lg mb-1" style={{ color: 'var(--text)' }}>Secure payment</h3>
          <p className="text-sm text-soft mb-5">Pay {formatINR(totalFare)} for your booking. This is a demo — no real charge.</p>

          <div className="surface-soft rounded-xl p-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg gradient-rail flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: 'var(--text)' }}>Demo Card</p>
                <p className="text-xs text-muted">4242 4242 4242 4242 · Any expiry/CVV</p>
              </div>
              <Badge tone="green" className="ml-auto"><ShieldCheck className="w-3 h-3" /> Encrypted</Badge>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Card number" placeholder="4242 4242 4242 4242" defaultValue="4242 4242 4242 4242" />
            <Input label="Name on card" placeholder="Cardholder name" defaultValue={user.email?.split('@')[0]} />
            <Input label="Expiry" placeholder="MM/YY" defaultValue="12/28" />
            <Input label="CVV" placeholder="123" defaultValue="123" />
          </div>

          <div className="mt-6 flex justify-between gap-3">
            <Button variant="outline" onClick={() => setStep(1)} disabled={paying}><ArrowLeft className="w-4 h-4" /> Back</Button>
            <Button size="lg" variant="primary" onClick={completePayment} loading={paying}>
              {paying ? 'Processing…' : <>Pay {formatINR(totalFare)} <Lock className="w-4 h-4" /></>}
            </Button>
          </div>

          {paying && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted animate-fade">
              <Loader2 className="w-4 h-4 animate-spin" /> Contacting bank securely…
            </div>
          )}
        </Card>
      )}

      {/* Step 3: Success */}
      {step === 3 && booking && (
        <div className="animate-fade">
          <Card className="p-8 text-center mb-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4 animate-pop">
              <CheckCircle2 className="w-9 h-9 text-emerald-500" />
            </div>
            <h2 className="font-display text-2xl font-extrabold" style={{ color: 'var(--text)' }}>
              {booking.status === 'Confirmed' ? 'Booking confirmed!' : 'Booked — on waitlist'}
            </h2>
            <p className="text-soft mt-1">A confirmation has been sent to {contactEmail}</p>

            <div className="mt-5 inline-flex flex-col items-center surface-soft rounded-xl px-6 py-3">
              <span className="text-xs text-muted font-semibold">PNR Number</span>
              <span className="font-display text-3xl font-extrabold tracking-wider text-rail-600 dark:text-rail-400">{booking.pnr}</span>
            </div>

            <div className="mt-5 grid sm:grid-cols-3 gap-3 text-left">
              <InfoBox label="Train">{booking.train_number}</InfoBox>
              <InfoBox label="Date">{formatDate(booking.travel_date)}</InfoBox>
              <InfoBox label="Class">{booking.class_code} · {booking.quota}</InfoBox>
            </div>

            <div className="mt-5 surface-soft rounded-xl p-4 text-left">
              <p className="text-xs font-bold text-muted uppercase tracking-wider mb-2">Passengers</p>
              {booking.passengers.map((p, i) => (
                <div key={i} className="flex justify-between text-sm py-1">
                  <span style={{ color: 'var(--text)' }}>{p.name} · {p.age}</span>
                  <span className="flex items-center gap-2">
                    {p.berth && <span className="text-muted text-xs">{p.berth}</span>}
                    <Badge tone={p.status === 'Confirmed' ? 'green' : 'amber'}>{p.status}</Badge>
                  </span>
                </div>
              ))}
              <div className="border-t mt-2 pt-2 flex justify-between font-bold" style={{ borderColor: 'var(--border)' }}>
                <span style={{ color: 'var(--text)' }}>Total paid</span>
                <span className="text-rail-600 dark:text-rail-400">{formatINR(Number(booking.total_fare))}</span>
              </div>
            </div>
          </Card>

          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="outline" onClick={() => navigate('/bookings')}><Ticket className="w-4 h-4" /> View my bookings</Button>
            <Button variant="primary" onClick={() => navigate(`/pnr?pnr=${booking.pnr}`)}>Track PNR <ArrowRight className="w-4 h-4" /></Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-sm text-muted">{label}</span>
      <span className="text-sm font-semibold text-right" style={{ color: 'var(--text)' }}>{children}</span>
    </div>
  );
}

function InfoBox({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="surface-soft rounded-lg px-3 py-2">
      <div className="text-xs text-muted">{label}</div>
      <div className="font-semibold text-sm" style={{ color: 'var(--text)' }}>{children}</div>
    </div>
  );
}
