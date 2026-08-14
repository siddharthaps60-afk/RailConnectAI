import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Station, Train, TrainStop } from '@/types';

export function useStations() {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('stations')
      .select('*')
      .order('name')
      .then(({ data }) => {
        setStations((data as Station[]) ?? []);
        setLoading(false);
      });
  }, []);

  return { stations, loading };
}

export function useTrains() {
  const [trains, setTrains] = useState<Train[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setLoading(true);
    supabase
      .from('trains')
      .select('*')
      .order('name')
      .then(({ data }) => {
        setTrains((data as Train[]) ?? []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { trains, loading, refresh };
}

export function useStops(trainNumber?: string) {
  const [stops, setStops] = useState<TrainStop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trainNumber) {
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from('train_stops')
      .select('*')
      .eq('train_number', trainNumber)
      .order('seq')
      .then(({ data }) => {
        setStops((data as TrainStop[]) ?? []);
        setLoading(false);
      });
  }, [trainNumber]);

  return { stops, loading };
}

export function useAllStops() {
  const [stops, setStops] = useState<TrainStop[]>([]);
  useEffect(() => {
    supabase.from('train_stops').select('*').then(({ data }) => setStops((data as TrainStop[]) ?? []));
  }, []);
  return stops;
}
