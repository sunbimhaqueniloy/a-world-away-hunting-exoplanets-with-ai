# Exoplanet Detection Fundamentals

## What Is an Exoplanet?

An **exoplanet** (extrasolar planet) is a planet orbiting a star outside our Solar System. Detecting and characterizing exoplanets requires isolating tiny physical signals induced by a relatively small, dim body orbiting a vastly brighter and more massive host star at interstellar distances.

## Why Direct Detection Is Difficult

Direct imaging attempts to capture photons reflected or emitted by a planet separately from its host star. Two physical factors make direct imaging rare, especially for small or close-in planets:

1. **Extreme flux contrast:** A Sun-like star typically outshines an orbiting planet in visible light by factors of $10^7$ to $10^{10}$.
2. **Tiny angular separation:** At distances of tens to thousands of light-years, a planet's orbit subtends a sub-arcsecond angle on the sky, causing stellar glare to overwhelm the planetary signal without specialized coronagraphs or interferometry.

## Direct vs. Indirect Detection Methods

Because direct imaging is feasible mainly for young, massive, wide-orbit gas giants, most known exoplanets have been discovered through **indirect methods** that measure a planet's effect on its host star:

- **Transit photometry:** Measures the periodic dip in a star's apparent brightness when a planet passes directly between the star and the observer. Space-based survey missions such as NASA's *Kepler* and *TESS* rely on this method.
- **Radial velocity (Doppler spectroscopy):** Measures the periodic wobble in the host star's spectral lines caused by gravitational tug from an orbiting planet.
- **Astrometry:** Tracks tiny periodic shifts in a star's two-dimensional position on the sky.
- **Gravitational microlensing:** Uses the gravitational field of a foreground star-planet system to temporarily magnify light from a more distant background star.

## The Transit Principle and Repeated Observations

In transit photometry, a telescope monitors the brightness (flux) of thousands of stars continuously over time, producing a **light curve**—a time series of relative stellar brightness.

When an orbiting planet crosses the stellar disk along the observer's line of sight:

1. Observed brightness drops slightly for a finite **transit duration** ($T_{\text{dur}}$).
2. The fractional drop at mid-transit is the **transit depth** ($\delta$).
3. Because the planet completes one orbit every **orbital period** ($P$), the dip repeats at regular intervals $P$.

A single brightness dip is rarely sufficient for triage or confirmation: spacecraft jitter, cosmic-ray hits, stellar flares, or starspot crossings can produce isolated flux excursions. **Repeated transit observations** separated by a consistent period $P$ with consistent depth and duration distinguish periodic orbital events from transient noise.

## Observational Limitations and False-Positive Scenarios

Even a strictly periodic transit-like dip does not guarantee a planet. In Kepler and TESS candidate catalogs, a large fraction of initial threshold-crossing events turn out to be **astrophysical false positives** or **non-planetary eclipses**:

- **Eclipsing binaries (EBs):** Two stars orbiting one another can eclipse each other. When one star is much smaller or cooler—or when the eclipse is grazing—the dip depth can mimic a gas-giant or even a smaller planet.
- **Blended / background eclipsing binaries (BEBs):** Light from a bright foreground star blends inside the telescope's photometric aperture with a fainter, unresolved background eclipsing binary. Dilution by the foreground star's constant light shrinks the fractional eclipse depth into the planetary regime (hundreds or thousands of parts per million).
- **Grazing transits:** If an object crosses near the limb of the star rather than across its center, the chord length is short and the duration/shape changes, creating ambiguity between a small planet and a larger grazing companion.
- **Brown dwarfs and low-mass stars:** Objects above roughly $13$–$22$ Earth radii (Jupiter is $\approx 11.2\,R_\oplus$) overlap in radius with brown dwarfs and very low-mass stars, which cannot be separated from giant planets by radius alone without mass measurements.
- **Stellar variability and instrumental artifacts:** Starspots, pulsations, and spacecraft momentum dumps can mimic or distort shallow transit signals.

Because photometric triage cannot resolve all of these degeneracies on its own, candidate dispositions are treated as prioritized triage categories rather than confirmed discoveries.
