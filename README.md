# half-fare-bd

You are on the bus, the helper is coming, and you are not sure if half
fare counts right now or how much to hand over. Open this page and it
tells you. It also has a polite Bangla card you can show the helper.

There is nothing to type. No route to enter, no account to make. After
the first load it works offline, which matters on a bus.

It is made for students in Bangladesh (secondary, college and
university) who travel on metropolitan city buses. It is built for a
phone first, Bangla first with an English toggle, and the text is large
enough to read while standing.

## The rule it shows

Students get half fare on metropolitan city bus services seven days a
week, from 6:00 am to 12:00 am, if they are in uniform or have a student
ID. Transport owners brought in the seven-day rule from 24 September
2024 (a Dhaka Road Transport Owners Association decision, in a BRTA
press release). The rule was checked on 20 December 2026.

Both dates are shown on the screen. You do not have to take the app's
word for it.

Sources Hwaryun checked for the topic (T-HWARYUN-006):

- The Financial Express, students to get half fare in city bus services
  round the week: https://today.thefinancialexpress.com.bd/print/students-to-get-half-fare-in-city-bus-services-round-the-week-1727116544
- The Daily Star, 28 November 2026, students seizing buses after a
  half-fare refusal: https://www.thedailystar.net/news/news/du-students-seize-over-20-buses-after-student-alleges-harassment-4335171

## What v1 does

When it opens, it reads the phone clock, converts it to Asia/Dhaka
time, and says plainly whether half fare applies now or not. It checks
again every 30 seconds, so it changes over correctly at 6:00 am and at
midnight.

For the amount, tap the full fare that is written up in the bus. You
get the exact half, which notes and coins make it up, and how much
change you should get back from a 50 or 100 taka note.

If the helper will not accept it, one tap brings up a card in large
Bangla text. It says you have uniform or student ID, gives the
half-fare hours, and shows the amount. Underneath there is a safety
line, and it is worth reading before you need it: if you are refused,
do not argue on a moving bus. Pay, note the bus number, and report it
later.

The page itself is static, with a service worker so it keeps working
offline. It has no accounts and collects no data. It does not ask for
your location either.

## Limits

Two things are still not verified, and the app does not pretend
otherwise. The first is whether half fare applies below the Tk 10
minimum fare. The second is what happens to the 50 paisa on odd-taka
fares in real life. So the amount on screen is the exact half, and a
note says so. Both points need checking against the current BRTA fare
chart before this goes public.

Some older guides still say weekday only, or 8 am to 8 pm. The rule
above is the latest one Hwaryun found. The BRTA position should be
checked again before publishing.

This covers metropolitan city buses only. There are no intercity or
Metro Rail fares in it, and no route planner, maps, stop database or
complaint filing. Those were left out on purpose. The point is that it
works the moment you open it.

## Run and test

Serve the folder with any static server and open `index.html`. For
example, run `python3 -m http.server` in this folder.

The tests are in `tests/fare.test.mjs`:

`node --test tests/fare.test.mjs`

They cover the time boundaries (05:59, 06:00, 23:59 and 00:00), the
Dhaka timezone conversion, half amounts and note combinations for
every preset, odd-taka fares, and the change maths.
