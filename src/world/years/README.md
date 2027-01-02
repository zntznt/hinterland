# Climate record

Contains information from the Climatic Research Unit (University of East Anglia) and Met Office, licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

[CRU TS 4.09, 1901–2024](https://catalogue.ceda.ac.uk/uuid/9cf07e92afaa405da4f40b6733f362d3/), Harris et al. [dataset method](https://doi.org/10.1038/s41597-020-0453-3). The original half-degree monthly records are subsampled to 8 × 5 positions per coast. Ocean holes borrow the nearest available land location. The land mask identifies the original land sample. Base64 payload is signed little-endian 16-bit integers, precipitation in tenths of mm then temperature in tenths of a degree Celsius, ordered year, month, row, column from offshore to inland. Derived by years/extract.py. No WMO records are packaged.
