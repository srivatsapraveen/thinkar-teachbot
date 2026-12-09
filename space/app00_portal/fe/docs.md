# Functional Specification
Last updated: 2025-12-02 06:50 IST

---

# 🛠 Latest Release notes
### Features
- [x] [1. OnStart](#1-onstart) ✅ Done
- [x] [2. On Login](#2-on-login) 🚧 In Progress
- [ ] [3. On SSO / Google](#3-on-sso--google) ⏳ Pending
- [ ] [4. On Profile Update](#4-on-profile-update) ⏳ Pending
- [ ] [5. On Logout](#5-on-logout) ⏳ Pending
- [ ] [6. On Dashboard Load](#6-on-dashboard-load) 🚧 In Progress

---

# 📘 Table of Contents

### Functions 
0. Applications
1. Districts  
2. Organizations  
3. Users
4. Programs

---

# 📄 Detailed Specifications 

## Functions

### 0. Applications
- Applications are hardcoded in the /fe/app/00/lib/data/programs.json. Application IDs are mostly numbers. Applications belong to a set of 'programs' or 'workspaces' that include


-- 00 Neev Network : The main portal where we manage communities and partners.
-- 01 Neev Programs : The programs managed by the entire network.
-- 02 Neev Social : This is the default app that everyone gets (some content visible without login and more with login)
-- 03 Neev Personal : This is the default app that EVERYONE gets. This can have additional add on apps/modules for investments and games etc.
-- 04 Neev Professional : This is the default app for any organization. This can have additional add on apps/modules for managing an organization.

Neev AppStore
-- 10 Neev Education : These are all the apps for education. K-12 + ExamPrep + 
-- 20 Neev Healthcare : 
-- 30 Neev Livelihood :
-- 40 Neev Society :
-- 50 Neev Commerce :
-- 60 Neev Environment :
-- 70 Neev Commerce :
-- 80 Neev Experiences :
-- 90 Neev Marketplace : All new apps are built into the market place before becoming part of any domain.

All app-ids will be given based on the above tags. For example a new app might get an id like 90-25-0001 (market-year-4digit code) or 70-001 (domain-3digitcode). The exceptions will be 00,01 and 02 (just a 2 digit code) which are internal apps for the portal, personal and professional apps.
---

### 1. Districts
- Thinkar Foundation will setup centers in every district. Identified districts where we will work will be added into the district centers.
- Ideally the District code will be the 3 or 4 char pincode for that district (Note : Some districts have more than 1 pincode 560:561)

---

### 2. Organizations
- We can define any type of organization. Currently we use the following list of Org types
-- comm:Community
-- part:Partner

-- ngo:NGO
-- college:College
-- school:School
-- startup:Startup
-- ent:Enterprise
-- clinic:Clinic
-- hospital:Hospital
-- pharma:Pharmacy
