# City to Hub Mapping Reference

This document provides a quick reference for which hub serves which city in the LogiFlow network.

## Quick Reference Table

| City | Hub Name | Hub Code | Division | Zones |
|------|----------|----------|----------|-------|
| **Dhaka** | Dhaka Central Hub | DHK-C | Dhaka | 3 zones (North, South, East) |
| **Gazipur** | Gazipur Hub | GAZ-H | Dhaka | 1 zone |
| **Narayanganj** | Narayanganj Hub | NAR-H | Dhaka | 1 zone |
| **Tangail** | Tangail Hub | TAN-H | Dhaka | 1 zone |
| **Chattogram** | Chattogram Port Hub | CTG-P | Chattogram | 3 zones (Port, City, North) |
| **Cumilla** | Cumilla Regional Hub | CML-R | Chattogram | 1 zone |
| **Cox's Bazar** | Cox's Bazar Hub | COX-H | Chattogram | 1 zone |
| **Feni** | Feni Hub | FEN-H | Chattogram | 1 zone |
| **Rajshahi** | Rajshahi Central Hub | RAJ-C | Rajshahi | 2 zones (City, Metro) |
| **Bogura** | Bogura Hub | BOG-H | Rajshahi | 1 zone |
| **Pabna** | Pabna Hub | PAB-H | Rajshahi | 1 zone |
| **Sirajganj** | Sirajganj Hub | SIR-H | Rajshahi | 1 zone |
| **Khulna** | Khulna Regional Hub | KHL-R | Khulna | 2 zones (City, Metro) |
| **Jashore** | Jashore Hub | JAS-H | Khulna | 1 zone |
| **Kushtia** | Kushtia Hub | KUS-H | Khulna | 1 zone |
| **Satkhira** | Satkhira Hub | SAT-H | Khulna | 1 zone |
| **Barishal** | Barishal Central Hub | BAR-C | Barishal | 2 zones (City, Metro) |
| **Patuakhali** | Patuakhali Hub | PAT-H | Barishal | 1 zone |
| **Bhola** | Bhola Hub | BHO-H | Barishal | 1 zone |
| **Sylhet** | Sylhet Regional Hub | SYL-R | Sylhet | 2 zones (City, Metro) |
| **Moulvibazar** | Moulvibazar Hub | MOU-H | Sylhet | 1 zone |
| **Habiganj** | Habiganj Hub | HAB-H | Sylhet | 1 zone |
| **Rangpur** | Rangpur Central Hub | RAN-C | Rangpur | 2 zones (City, Metro) |
| **Dinajpur** | Dinajpur Hub | DIN-H | Rangpur | 1 zone |
| **Nilphamari** | Nilphamari Hub | NIL-H | Rangpur | 1 zone |
| **Mymensingh** | Mymensingh Regional Hub | MYM-R | Mymensingh | 2 zones (City, Metro) |
| **Jamalpur** | Jamalpur Hub | JAM-H | Mymensingh | 1 zone |
| **Netrokona** | Netrokona Hub | NET-H | Mymensingh | 1 zone |

## Cities WITHOUT Direct Hubs

The following major cities from the BANGLADESH_CITIES constant do NOT have dedicated hubs yet. They are served by the nearest major hub in their division:

### Dhaka Division
- Faridpur → Served by Dhaka Central Hub
- Gopalganj → Served by Dhaka Central Hub
- Kishoreganj → Served by Dhaka Central Hub
- Madaripur → Served by Dhaka Central Hub
- Manikganj → Served by Dhaka Central Hub
- Munshiganj → Served by Dhaka Central Hub
- Narsingdi → Served by Narayanganj Hub
- Rajbari → Served by Dhaka Central Hub
- Shariatpur → Served by Dhaka Central Hub

### Chattogram Division
- Bandarban → Served by Chattogram Port Hub
- Brahmanbaria → Served by Cumilla Regional Hub
- Chandpur → Served by Cumilla Regional Hub
- Khagrachhari → Served by Chattogram Port Hub
- Lakshmipur → Served by Feni Hub
- Noakhali → Served by Feni Hub
- Rangamati → Served by Chattogram Port Hub

### Rajshahi Division
- Chapainawabganj → Served by Rajshahi Central Hub
- Joypurhat → Served by Bogura Hub
- Naogaon → Served by Rajshahi Central Hub
- Natore → Served by Rajshahi Central Hub

### Khulna Division
- Bagerhat → Served by Khulna Regional Hub
- Chuadanga → Served by Jashore Hub
- Jhenaidah → Served by Jashore Hub
- Magura → Served by Jashore Hub
- Meherpur → Served by Jashore Hub
- Narail → Served by Khulna Regional Hub

### Barishal Division
- Barguna → Served by Barishal Central Hub
- Jhalokathi → Served by Barishal Central Hub
- Pirojpur → Served by Barishal Central Hub

### Sylhet Division
- Sunamganj → Served by Sylhet Regional Hub

### Rangpur Division
- Gaibandha → Served by Rangpur Central Hub
- Kurigram → Served by Rangpur Central Hub
- Lalmonirhat → Served by Nilphamari Hub
- Panchagarh → Served by Nilphamari Hub
- Thakurgaon → Served by Dinajpur Hub

### Mymensingh Division
- Sherpur → Served by Mymensingh Regional Hub

## Hub Service Radius

Each hub is designed to serve:
1. **Primary Zone**: The city where the hub is located
2. **Secondary Zones**: Nearby cities within 50-100km radius
3. **Extended Coverage**: Entire district under emergency/special arrangements

## Adding New Hubs

To add a new hub for any of the cities without direct hubs:

1. Update `src/prisma/seed.ts` in the `hubsData` array
2. Add corresponding zones in the `zonesData` array
3. Run `npm run db:seed` to update the database
4. Update this documentation file

### Template for New Hub

```typescript
// In hubsData array
{ 
  name: '{City Name} Hub', 
  code: '{3-LETTER-CODE}-H', 
  city: '{City Name}', 
  address: '{Street Address}, {City}-{Postal}', 
  phone: '+880170000XXXX' 
}

// In zonesData array
{ 
  name: '{City Name} Main', 
  code: 'ZN-{3-LETTER}-M', 
  hubCode: '{3-LETTER-CODE}-H', 
  description: '{City name} city and surrounding areas' 
}
```

## Priority List for Future Hub Expansion

Based on population and commercial activity, these cities should get dedicated hubs next:

### High Priority (100K+ population)
1. Faridpur
2. Kishoreganj
3. Brahmanbaria
4. Chandpur
5. Noakhali
6. Natore
7. Jhenaidah
8. Sunamganj
9. Kurigram

### Medium Priority (50K-100K population)
1. Madaripur
2. Narsingdi
3. Gopalganj
4. Shariatpur
5. Lakshmipur
6. Khagrachhari
7. Rangamati
8. Bandarban
9. Chapainawabganj
10. Joypurhat

### Low Priority (Strategic locations)
1. Border areas: Panchagarh, Lalmonirhat, Meherpur
2. Coastal areas: Barguna, Pirojpur
3. Remote areas: Sherpur, Thakurgaon

## Support Contact

For hub assignment queries or zone coverage questions:
- Operations Team: ops@demo.logiflow.app
- Admin Dashboard: Check real-time hub capacity and coverage

---

**Last Updated**: December 28, 2026  
**Coverage**: 28 hubs, 38+ zones  
**Network Status**: ✅ Operational
