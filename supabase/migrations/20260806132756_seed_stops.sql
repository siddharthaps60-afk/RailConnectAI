/*
# RailConnect AI — Seed Train Stops

Route stops for the seeded trains with sequence, arrival/departure times,
distance from origin, and platform numbers. Used for live train status, route,
and fare enquiry.
*/

-- 12951 Mumbai Rajdhani: BCT -> NDLS
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('12951','BCT',1,NULL,'17:00',0,1),
  ('12951','BCT',2,NULL,'17:00',0,1),
  ('12951','BPL',2,'02:35','02:40',780,3),
  ('12951','NGP',3,'07:50','07:58',800,2),
  ('12951','ETW',4,'12:15','12:17',300,1),
  ('12951','NDLS',5,'08:35',NULL,1385,2)
ON CONFLICT DO NOTHING;

-- 12302 Howrah Rajdhani: HWH -> NDLS
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('12302','HWH',1,NULL,'16:55',0,3),
  ('12302','DHN',2,'20:18','20:23',259,2),
  ('12302','GKP',3,'01:05','01:15',750,1),
  ('12302','CNB',4,'05:40','05:48',1011,3),
  ('12302','NDLS',5,'10:00',NULL,1450,7)
ON CONFLICT DO NOTHING;

-- 12009 Shatabdi: NDLS -> JP
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('12009','NDLS',1,NULL,'06:05',0,2),
  ('12009','CNB',2,'09:50','09:52',440,1),
  ('12009','JP',3,'12:45',NULL,590,4)
ON CONFLICT DO NOTHING;

-- 12621 Tamil Nadu Express: NDLS -> MAS
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('12621','NDLS',1,NULL,'22:30',0,9),
  ('12621','BPL',2,'05:20','05:25',705,2),
  ('12621','NGP',3,'10:35','10:45',1093,1),
  ('12621','BBS',4,'18:10','18:15',1640,3),
  ('12621','MAS',5,'07:10',NULL,2180,5)
ON CONFLICT DO NOTHING;

-- 22691 Rajdhani: SBC -> NDLS
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('22691','SBC',1,NULL,'20:00',0,1),
  ('22691','BPL',2,'08:25','08:30',1360,2),
  ('22691','CNB',3,'13:50','13:55',1850,1),
  ('22691','NDLS',4,'05:55',NULL,2150,6)
ON CONFLICT DO NOTHING;

-- 12953 August Kranti Rajdhani: BCT -> NDLS
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('12953','BCT',1,NULL,'17:40',0,1),
  ('12953','BPL',2,'03:05','03:10',780,3),
  ('12953','CNB',3,'07:20','07:25',1100,1),
  ('12953','NDLS',4,'09:55',NULL,1385,3)
ON CONFLICT DO NOTHING;

-- 12301 NDLS Rajdhani: NDLS -> HWH
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('12301','NDLS',1,NULL,'16:25',0,8),
  ('12301','CNB',2,'20:35','20:43',440,2),
  ('12301','GKP',3,'01:10','01:20',750,1),
  ('12301','DHN',4,'05:48','05:53',1191,2),
  ('12301','HWH',5,'10:00',NULL,1450,4)
ON CONFLICT DO NOTHING;

-- 12626 Kerala Express: NDLS -> SBC
INSERT INTO train_stops (train_number, station_code, seq, arr_time, dep_time, distance_km, platform) VALUES
  ('12626','NDLS',1,NULL,'11:35',0,5),
  ('12626','BPL',2,'17:50','17:55',705,1),
  ('12626','NGP',3,'22:50','23:00',1093,3),
  ('12626','SBC',4,'02:30',NULL,2150,2)
ON CONFLICT DO NOTHING;
