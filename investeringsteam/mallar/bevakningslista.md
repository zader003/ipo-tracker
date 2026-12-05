# Bevakningslista

Kopiera filen till `investeringsteam/privat/bevakningslista.md` och fyll i. Katalogen `privat/` ignoreras av git eftersom repot är publikt. Används av `/handelsdag` och `investeringsteam/handel/bevakning.py`.

Ange tickers i **Yahoo Finance-format** i första kolumnen:

| Börs | Format | Exempel |
|---|---|---|
| USA (NYSE, Nasdaq) | bara tickern | `NVDA`, `AAPL`, `BRK-B` |
| Stockholm | tillägg `.ST`, bindestreck för aktieslag | `VOLV-B.ST`, `ERIC-B.ST` |
| Amsterdam | `.AS` | `ASML.AS` |
| Frankfurt (Xetra) | `.DE` | `SAP.DE` |
| Paris | `.PA` | `MC.PA` |
| London | `.L` | `AZN.L` |

Osäker på formatet? Sök på bolaget på finance.yahoo.com; tickern står i adressen.

| Ticker | Varför jag bevakar | Anteckningar |
|---|---|---|
| <TICKER> | <t.ex. rapport på torsdag, bryter ut ur intervall> | <egna nivåer eller observationer> |
