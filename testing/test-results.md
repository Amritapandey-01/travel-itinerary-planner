# Production test results

| # | Test | Expected | Result | Pass/Fail |
|---|---|---|---|---|
| 1 | Bob opens Alice's trip | 404, "Trip not found" | 404 Not Found | Pass |
| 2 | Bob's trip list | No Alice trip | Empty list | Pass |
| 3 | Alice's trip list | Shows Alice trip | Shows "Alice trip" | Pass |
| 4 | No token on /trips | 401, "Please log in first" | 401 Unauthorized | Pass |
| 5 | Tourist creates package | 403, "Only guides can manage tour packages" | 403 Forbidden | Pass |
| 6 | Tourist login and trip creation | Trip list loads and new trip appears | As observed in browser | Pass |
| 7 | Guide publishes, tourist browses and copies | Package visible to tourist, copy works | As observed in browser | Pass |
| 8 | Phone layout | No sideways scroll, single-column cards | As observed at phone width | Pass |

## Lighthouse (desktop)

Tool: PageSpeed Insights (Google's hosted Lighthouse), desktop
Performance: 99 | Accessibility: 100 | Best Practices: 96 | SEO: 90
First Contentful Paint: 0.8 s | Largest Contentful Paint: 0.8 s
Total Blocking Time: 0 ms | Cumulative Layout Shift: 0

Also run: Lighthouse 13.9.1 from the command line, saved in testing/lighthouse-report.html