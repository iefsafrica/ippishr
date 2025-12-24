INSERT INTO client.clients (
    id, name, contact_person, email, phone, address, status, projects
) VALUES
    ('CLT-001', 'Federal Government', 'John Adewale', 'john.adewale@fg.gov.ng', '+234 801 234 5678', 'Federal Secretariat, Abuja', 'active', 3),
    ('CLT-002', 'Ministry of Finance', 'Sarah Okafor', 'sarah.okafor@finance.gov.ng', '+234 802 345 6789', 'Finance HQ, Garki, Abuja', 'active', 1),
    ('CLT-003', 'Ministry of Education', 'Emmanuel Bello', 'emmanuel.bello@education.gov.ng', '+234 803 456 7890', 'Education Complex, Wuse, Abuja', 'active', 1),
    ('CLT-004', 'Civil Service Commission', 'Amina Ibrahim', 'amina.ibrahim@csc.gov.ng', '+234 804 567 8901', 'CSC Building, Maitama, Abuja', 'active', 1),
    ('CLT-005', 'Ministry of Health', 'David Okonkwo', 'david.okonkwo@health.gov.ng', '+234 805 678 9012', 'Health Secretariat, Central District, Abuja', 'inactive', 1)
ON CONFLICT (id) DO NOTHING;
