# Stitch Asset Audit Report

Audit of the 20 HTML files in `stitch-reference/stitch_coastline_rentals_homepage_design/`.
External image downloads were skipped per instructions; duplicate Base64 payloads were deduplicated by SHA-256 hash; all Stitch reference files remain unmodified.

---

## 1. Extracted Base64 Images (`public/images/`)

4 unique PNG images were extracted from 15 embedded `data:image/png;base64,...` occurrences:

| Local File | Size (bytes) | Alt / Subject | Screens Using Base64 Copy |
| --- | ---: | --- | --- |
| `public/images/royal-enfield-classic-350.png` | 928,201 | Royal Enfield Classic 350 | `booking_request_received` (desktop, mobile), `complete_your_booking` (desktop, mobile), `customer_login` (desktop), `track_your_booking` (desktop, mobile) |
| `public/images/tvs-jupiter.png` | 811,104 | TVS Jupiter | `explore_bikes` (desktop, mobile), `homepage` (desktop, mobile) |
| `public/images/maruti-suzuki-swift.png` | 804,332 | Maruti Suzuki Swift | `my_bookings` (desktop, mobile) |
| `public/images/tata-nexon-ev.png` | 818,566 | Tata Nexon EV | `royal_enfield_classic_350` (desktop, mobile) |

*(5 screens contain no `<img>` tags or Base64 images: `create_account` desktop/mobile, `customer_login` mobile, and `forgot_password` desktop/mobile.)*

---

## 2. External Image URLs (Not Downloaded)

10 unique `https://lh3.googleusercontent.com/aida/...` image URLs were found across the HTML files (font/Tailwind CDNs and `wa.me` links excluded):

| # | Subject / Role | Local Base64 Copy? | Occurrences | Screens | Full URL |
| --- | --- | --- | ---: | --- | --- |
| 1 | Hero: SUV on Malvan coastal highway | No | 2 | `homepage` (desktop, mobile) | `https://lh3.googleusercontent.com/aida/ALJJyrB2RGaCdUu89ybhMu-sm4nt6IxVbpmhTWJxJNlXZfQCIFCGGf_ejl2jkGcEb_UHYpbb1NeW8HaovehaM7uUarOvwAuhTFAqP-7EkQO_zS1BdGstk_hHKH1cnxyM-F3yzuWLkcNwizYEROQOanFLHS5NmXQe9CnjWC4HAW8WIymDg5QB2oEeL5aM4mTn_FyBiYlsmpSNBxBVd1zslgUSvXXa4yIAssH0AfjmsTFOv01TIvoXlLBj4_DFswyfDuj8Bw5SAORa` |
| 2 | Royal Enfield Classic 350 | Yes (`royal-enfield-classic-350.png`) | 16 | `complete_your_booking` (desktop), `explore_bikes` (d/m), `homepage` (d/m), `my_bookings` (d/m), `royal_enfield_classic_350` (d/m), `track_your_booking` (d/m) | `https://lh3.googleusercontent.com/aida/ALJJyrD8iKJj6No6oEGzwKy62f96W7eKua6rPO8z7tHGuG_Sf8ow-kt1X7ecN8naouMkCa1V7ZY8I2e_Scyvf-uq4BLhgjkj0Gkq2ZRF4DLnkVM1ZgnD0nwZyea8Ghe-NtN3gSk6dzAbWXiuWy97j4Q8eOGwrALYFuPThGXXHuwskfBLSnvNZ6zwUK-yIt2SSpjYhX3fHnetC3XaoPd7NR2xadLLhnN5HHx4ZLGb70qgd6GH8XQV20oq_OrDbEA` |
| 3 | Honda Activa 6G | No | 10 | `complete_your_booking` (desktop), `explore_bikes` (d/m), `homepage` (d/m), `my_bookings` (d/m), `royal_enfield_classic_350` (desktop) | `https://lh3.googleusercontent.com/aida/ALJJyrD7OiJtzHN8kdR_Mvh5G0OsU7u7qaNZrDCrmcQ2bqebzQ1E-JDrrFePXWqjVmmBeJQs86e2xg60Z2O7LCKekmZJI7jcpMzwyjoVG51pQ1ZgjsYJbmzJgVcwaNVZuJf-31t65efnyMw7QlOGG-_DU8dMDnDVnggEdcRPOynL57dj3KA2TGtMnHFlm6OTxySfGnyoE5SVw_11IJULo35FXDYcXdUCpmZKhAYBcdt5tguQmXzoFDNJyRia` |
| 4 | Tata Nexon EV | Yes (`tata-nexon-ev.png`) | 12 | `complete_your_booking` (desktop), `explore_bikes` (d/m), `homepage` (d/m), `my_bookings` (d/m), `royal_enfield_classic_350` (desktop), `track_your_booking` (d/m) | `https://lh3.googleusercontent.com/aida/ALJJyrBdLmmgk-57KD12xDp8-ikU4qpPPR3j2DduNjeoIu1rewvxNrbHmUh_p8pSimv9PrcapoIS51_J-nHMh5FZYOHTOJoR_ZLhXA84QU2G0_iKb3o5ymPsSx3QJM8zo9_-XlnW4xCuKMGeCIEpFg75RJcY4dv9LTXziAlQz1UJJHcNV7BfzFToLFai7sfGLqGsB5pb2J69mgPsjNZjKAS3Cq4EQGkjR6_bYzG-BMuGLF9my-_PoT8H` |
| 5 | Hyundai Creta | No | 12 | `complete_your_booking` (desktop), `explore_bikes` (d/m), `homepage` (d/m), `my_bookings` (d/m), `royal_enfield_classic_350` (desktop), `track_your_booking` (d/m) | `https://lh3.googleusercontent.com/aida/ALJJyrDeD4TIhj1D7wlD3ExnI8xwHD1QGCuU6zQSPcqh8Re_I83XpqDnxfpABpyVBHGcvEpQvewIm0so60nlW16QYEkqccHUsPbo3rnJR1vy2NKvWVdgJtDoiHI3wBsiAjvu4ABNXZ-_boto7kjhKGxkb3ysR9k3ctwTesBpmt3xEtuT5tIQZKcdhFXX-VJtt2L2DrPgkDXxSPsCOR61A71jovWgned3o3DDMgJTCJO_1k9xhstZcw` |
| 6 | Maruti Suzuki Swift | Yes (`maruti-suzuki-swift.png`) | 10 | `complete_your_booking` (desktop), `explore_bikes` (d/m), `homepage` (d/m), `royal_enfield_classic_350` (desktop), `track_your_booking` (d/m) | `https://lh3.googleusercontent.com/aida/ALJJyrDdWZO5jXnVJtQM7JJ48B-MWIXD5zEXIDn93ThZ8kBf9kcOOvYxCEeGLvpY2pF6yw93RD-etse636vuHk0Plsx8zMfj20buxqPJNgn8CN-o3cjxzcFT4Ns15GyGPvAVBxe2_ShI5vKmXoDIUL4QHdjJ-2ZF_6_qZUkSwgicuJLAHd4uTgPzg-BC4a1rZuGIdlLgP_IYFGC0Dyg2DyEBvhiSMF7-4yaUBHW-Fr8KYDlyO9Nb` |
| 7 | Bajaj Pulsar 150 | No | 6 | `explore_bikes` (d/m), `my_bookings` (d/m), `royal_enfield_classic_350` (d/m) | `https://lh3.googleusercontent.com/aida/ALJJyrDgH3d2jcx7-vYyRQ6b_GipIC_W4xTIcHFk68ZRzURSxpBISozkdYNHLAfvkLvE8KIvK62yknUpnxfGaB25kiCh9m3UCP10LMpN7EJT4V8iO4hksEoRxRPvovey5RNZgHGtY3pX0aUipN59xQ13r980FUhb37PpgZojR9llwJBYiapfaf6rAOBDv_69jsmmk-8X5gvBQKtnt2KwdXys-f1jl6IKAQYtKpAyAkGf_ntCk9-VmF1mcuqs` |
| 8 | Classic 350 — Side profile view | No | 2 | `royal_enfield_classic_350` (desktop, mobile) | `https://lh3.googleusercontent.com/aida/ALJJyrC3C634yrEYa2PhIjnhvRW0UKQwS0lfyWQUMQt83_fZNO4sKdWlqhhf4eB9KR2n3Wv_n0XHRGBeWxn_-FGzs3VVeAUf016gN-5ZXYPCeGtH3cbOV41CpUh-YxIxrbbcwC9BgJ59zoGiiByETItBfeOS2iJSB5Ikfhj25VSkcMEXXG9xLZVcEPr6B1-xOnjJ3akwTlbLgTpSbEzyLOnFGL4No5D4XyibRUe3KoLlEh1F6K7nJg4nqh1rkgTWtOo0` |
| 9 | Classic 350 — Instrument cluster view | No | 2 | `royal_enfield_classic_350` (desktop, mobile) | `https://lh3.googleusercontent.com/aida/ALJJyrAsn8Qs6FciXdiS42BtUcc4e5BHnDhfbUCcdJkE8_myCgwuHW0Qyb2K5TGL3v6I4oWYB9kVR5h9CH8AXzBf47CaT_ODaLxkzbROJ5-XTo1NoDkB1_R9AcQR7yEc34Isi_BRFiaRsvn9sOz985k8jrQoWy3Y861wKzBsofdnpWbwrGnb0rGEuwWc45cXCjtLLH5gbJahq5dpu8UXpLPoY1jol1mn4OGATR85HBcAvMxfJ7DY3pRnxKWKnWJy0c0` |
| 10 | Classic 350 — Engine detail view | No | 2 | `royal_enfield_classic_350` (desktop, mobile) | `https://lh3.googleusercontent.com/aida/ALJJyrBMVx8rff8C8Mg7sFeq51Lw2kzZiGBXgLwrKU3vdZ7dS2gc_GuKUAHizhCmuYclyTVnqhb8l0F0DfY7wlQeqCUKG-6dkWCWkqaNRh0rGvWdQJmEpYb1OWSz8XKGNNMd9s3jLhZjm48lo933GrO1-x36iTH6Ag4EAzO3Cfxlw2-dmjUDpibZYdlqJAFfAMPo14zwIpmESsgPu-kVisQ7Ip7FaH9xyh8j5n5-vcK5ND4o7WZAPLE5iQLHJDQ8NQ` |

---

## 3. Missing / Unresolved Image References

### A. Broken Relative `data-img` Paths (in HTML UI)
In `coastline_rentals_royal_enfield_classic_350_desktop_1440px/code.html`, the 4 gallery thumbnail buttons use unresolved relative `data-img` paths that do not exist in the workspace:
- `../../images/iso_classic_350.jpg`
- `../../images/classic_350_profile.jpg`
- `../../images/classic_350_cockpit.jpg`
- `../../images/classic_350_engine.jpg`

*(Inside those same `<button>` elements, the `<img>` tags point to the `lh3.googleusercontent.com/aida/...` URLs above.)*

### B. Unresolved `data-stitch-original-script` Metadata Paths
5 files retain original relative paths inside `data-stitch-original-script` attributes (already rewritten to `lh3.googleusercontent.com/aida/...` inside the `<script>` bodies):
- `../../images/iso_classic_350.jpg`
- `../../images/iso_activa_6g.jpg`
- `../../images/iso_nexon_ev.jpg`
- `../../images/iso_creta.jpg`
- `../../images/iso_swift.jpg`
- `../../images/classic_350_profile.jpg`
- `../../images/classic_350_cockpit.jpg`
- `../../images/classic_350_engine.jpg`

### C. Assets Missing Locally (External-Only in Stitch HTML)
Because external URLs were not downloaded yet, **7 of the 10 external assets have no local file in `public/images/`**:
1. Homepage hero image (SUV on Malvan coastal highway)
2. Honda Activa 6G
3. Hyundai Creta
4. Bajaj Pulsar 150
5. Royal Enfield Classic 350 — Side profile view
6. Royal Enfield Classic 350 — Instrument cluster view
7. Royal Enfield Classic 350 — Engine detail view
