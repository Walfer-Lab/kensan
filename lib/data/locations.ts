export interface CountryOption {
  code: string;
  name: string;
  dialCode: string;
  states: string[];
}

export const COUNTRIES: CountryOption[] = [
  {
    code: "IN",
    name: "India",
    dialCode: "+91",
    states: [
      "Andhra Pradesh",
      "Arunachal Pradesh",
      "Assam",
      "Bihar",
      "Chandigarh",
      "Chhattisgarh",
      "Delhi",
      "Goa",
      "Gujarat",
      "Haryana",
      "Himachal Pradesh",
      "Jammu and Kashmir",
      "Jharkhand",
      "Karnataka",
      "Kerala",
      "Ladakh",
      "Madhya Pradesh",
      "Maharashtra",
      "Manipur",
      "Meghalaya",
      "Mizoram",
      "Nagaland",
      "Odisha",
      "Puducherry",
      "Punjab",
      "Rajasthan",
      "Sikkim",
      "Tamil Nadu",
      "Telangana",
      "Tripura",
      "Uttar Pradesh",
      "Uttarakhand",
      "West Bengal",
    ],
  },
  {
    code: "US",
    name: "United States",
    dialCode: "+1",
    states: [
      "California",
      "Florida",
      "Georgia",
      "Illinois",
      "Massachusetts",
      "New Jersey",
      "New York",
      "North Carolina",
      "Pennsylvania",
      "Texas",
      "Virginia",
      "Washington",
      "Other State",
    ],
  },
  {
    code: "GB",
    name: "United Kingdom",
    dialCode: "+44",
    states: ["England", "Northern Ireland", "Scotland", "Wales"],
  },
  {
    code: "CA",
    name: "Canada",
    dialCode: "+1",
    states: [
      "Alberta",
      "British Columbia",
      "Manitoba",
      "Ontario",
      "Quebec",
      "Saskatchewan",
      "Other Province",
    ],
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    dialCode: "+971",
    states: ["Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain"],
  },
  {
    code: "SG",
    name: "Singapore",
    dialCode: "+65",
    states: ["Central Region", "East Region", "North Region", "North-East Region", "West Region"],
  },
  {
    code: "AU",
    name: "Australia",
    dialCode: "+61",
    states: [
      "Australian Capital Territory",
      "New South Wales",
      "Northern Territory",
      "Queensland",
      "South Australia",
      "Tasmania",
      "Victoria",
      "Western Australia",
    ],
  },
  {
    code: "DE",
    name: "Germany",
    dialCode: "+49",
    states: ["Baden-Wuerttemberg", "Bavaria", "Berlin", "Hamburg", "Hesse", "North Rhine-Westphalia", "Other State"],
  },
];

export function getCountryByName(name: string | null | undefined): CountryOption {
  return COUNTRIES.find((c) => c.name === name) ?? COUNTRIES[0];
}
