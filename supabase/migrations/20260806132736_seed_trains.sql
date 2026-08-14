/*
# RailConnect AI — Seed Trains

8 popular Indian trains with class-wise fare + availability, running days,
departure/arrival/duration. classes is a JSONB array of
{code,name,fare,available}. running_days is a bitmask Sun=1..Sat=64 (127 = daily).

1. 12951 Rajdhani Express (Mumbai BCT -> New Delhi NDLS)
2. 12302 Howrah Rajdhani (Howrah HWH -> New Delhi NDLS)
3. 12009 Shatabdi Express (New Delhi NDLS -> Ajmer via JP)
4. 12626 Kerala Express (New Delhi NDLS -> Trivandrum) — simplified to SBC
5. 12259 Sealdah Duronto — simplified
6. 12621 Tamil Nadu Express (New Delhi NDLS -> Chennai MAS)
7. 22691 Rajdhani Express (KSR Bengaluru SBC -> New Delhi NDLS)
8. 12953 August Kranti Rajdhani (Mumbai BCT -> New Delhi NDLS)

For demo simplicity, some are simplified to the seeded station pairs.
*/

INSERT INTO trains (number, name, type, source_code, dest_code, dep_time, arr_time, duration_min, running_days, classes, pantry) VALUES
  ('12951','Mumbai Rajdhani Express','Rajdhani','BCT','NDLS','17:00','08:35',935,127,
    '[{"code":"3A","name":"AC 3 Tier","fare":2450,"available":42},{"code":"2A","name":"AC 2 Tier","fare":3520,"available":18},{"code":"1A","name":"AC First Class","fare":5830,"available":6}]'::jsonb, true),
  ('12302','Howrah Rajdhani Express','Rajdhani','HWH','NDLS','16:55','10:00',1025,127,
    '[{"code":"3A","name":"AC 3 Tier","fare":2660,"available":55},{"code":"2A","name":"AC 2 Tier","fare":3820,"available":22},{"code":"1A","name":"AC First Class","fare":6300,"available":4}]'::jsonb, true),
  ('12009','Ajmer Shatabdi Express','Shatabdi','NDLS','JP','06:05','12:45',400,127,
    '[{"code":"CC","name":"Chair Car","fare":640,"available":78},{"code":"EC","name":"Exec Chair Car","fare":1240,"available":24}]'::jsonb, true),
  ('12621','Tamil Nadu Express','Superfast','NDLS','MAS','22:30','07:10',2140,127,
    '[{"code":"SL","name":"Sleeper","fare":730,"available":120},{"code":"3A","name":"AC 3 Tier","fare":1965,"available":38},{"code":"2A","name":"AC 2 Tier","fare":2835,"available":12},{"code":"1A","name":"AC First Class","fare":4710,"available":3}]'::jsonb, false),
  ('22691','Rajdhani Express','Rajdhani','SBC','NDLS','20:00','05:55',2375,127,
    '[{"code":"3A","name":"AC 3 Tier","fare":3120,"available":29},{"code":"2A","name":"AC 2 Tier","fare":4475,"available":9},{"code":"1A","name":"AC First Class","fare":7420,"available":2}]'::jsonb, true),
  ('12953','August Kranti Rajdhani','Rajdhani','BCT','NDLS','17:40','09:55',975,127,
    '[{"code":"3A","name":"AC 3 Tier","fare":2510,"available":47},{"code":"2A","name":"AC 2 Tier","fare":3600,"available":15},{"code":"1A","name":"AC First Class","fare":5960,"available":5}]'::jsonb, true),
  ('12301','New Delhi Rajdhani','Rajdhani','NDLS','HWH','16:25','10:00',1035,127,
    '[{"code":"3A","name":"AC 3 Tier","fare":2660,"available":51},{"code":"2A","name":"AC 2 Tier","fare":3820,"available":19},{"code":"1A","name":"AC First Class","fare":6300,"available":7}]'::jsonb, true),
  ('12626','Kerala Express','Superfast','NDLS','SBC','11:35','02:30',2235,127,
    '[{"code":"SL","name":"Sleeper","fare":760,"available":96},{"code":"3A","name":"AC 3 Tier","fare":2020,"available":33},{"code":"2A","name":"AC 2 Tier","fare":2910,"available":14}]'::jsonb, false)
ON CONFLICT (number) DO UPDATE SET
  name = EXCLUDED.name, type = EXCLUDED.type, source_code = EXCLUDED.source_code,
  dest_code = EXCLUDED.dest_code, dep_time = EXCLUDED.dep_time, arr_time = EXCLUDED.arr_time,
  duration_min = EXCLUDED.duration_min, running_days = EXCLUDED.running_days,
  classes = EXCLUDED.classes, pantry = EXCLUDED.pantry;
