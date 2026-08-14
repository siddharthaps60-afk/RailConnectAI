/*
# RailConnect AI — Seed Stations

Populates major Indian railway stations with codes.
*/

INSERT INTO stations (code, name, city, state) VALUES
  ('NDLS','New Delhi','Delhi','Delhi'),
  ('BCT','Mumbai Central','Mumbai','Maharashtra'),
  ('CSMT','Mumbai CSMT','Mumbai','Maharashtra'),
  ('HWH','Howrah Junction','Kolkata','West Bengal'),
  ('SBC','KSR Bengaluru','Bengaluru','Karnataka'),
  ('MAS','Chennai Central','Chennai','Tamil Nadu'),
  ('SC','Secunderabad Jn','Hyderabad','Telangana'),
  ('PNBE','Patna Junction','Patna','Bihar'),
  ('LKO','Lucknow Charbagh','Lucknow','Uttar Pradesh'),
  ('JP','Jaipur Junction','Jaipur','Rajasthan'),
  ('ADI','Ahmedabad Junction','Ahmedabad','Gujarat'),
  ('PUNE','Pune Junction','Pune','Maharashtra'),
  ('BBS','Bhubaneswar','Bhubaneswar','Odisha'),
  ('GKP','Gorakhpur Junction','Gorakhpur','Uttar Pradesh'),
  ('ALD','Prayagraj Junction','Prayagraj','Uttar Pradesh'),
  ('CNB','Kanpur Central','Kanpur','Uttar Pradesh'),
  ('NGP','Nagpur Junction','Nagpur','Maharashtra'),
  ('BPL','Bhopal Junction','Bhopal','Madhya Pradesh'),
  ('ETW','Etawah','Etawah','Uttar Pradesh'),
  ('BSB','Varanasi Junction','Varanasi','Uttar Pradesh'),
  ('DDU','Pt. Deen Dayal Upadhyaya Jn','Mughalsarai','Uttar Pradesh'),
  ('ASN','Asansol Junction','Asansol','West Bengal'),
  ('DHN','Dhanbad Junction','Dhanbad','Jharkhand')
ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, city = EXCLUDED.city, state = EXCLUDED.state;
