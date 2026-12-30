package cr.djimenez.quetzal;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FlightTest {
    private final Flight.Anchor a = new Flight.Anchor("forest", 0, 80, 0, 100);

    @Test void expiryIsExclusive() {
        assertEquals(Flight.Check.OK, Flight.check(a, "forest", 0, 80, 0, 339, true));
        assertEquals(Flight.Check.EXPIRED, Flight.check(a, "forest", 0, 80, 0, 340, true));
        assertEquals(Flight.Check.MISSING, Flight.check(null, "forest", 0, 80, 0, 0, true));
    }
    @Test void distanceIsThreeDimensional() {
        assertEquals(Flight.Check.OK, Flight.check(a, "forest", 36, 80, 0, 101, true));
        assertEquals(Flight.Check.DISTANCE, Flight.check(a, "forest", 36, 81, 0, 101, true));
    }
    @Test void neverCrossWorldsOrReturnToObstacles() {
        assertEquals(Flight.Check.WORLD, Flight.check(a, "other", 0, 80, 0, 101, true));
        assertEquals(Flight.Check.OBSTRUCTED, Flight.check(a, "forest", 0, 80, 0, 101, false));
    }
    @Test void pitchTradesSpeedForHeight() {
        var flat = Flight.launch(0, 0);
        var high = Flight.launch(0, -90);
        assertTrue(flat.z() > high.z() && flat.y() < high.y());
        assertEquals(-1.45, Flight.launch(90, 0).x(), 0.001);
        assertEquals(flat, Flight.launch(0, 90));
    }
}
