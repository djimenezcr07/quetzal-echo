package cr.djimenez.quetzal;

/** Independent, deterministic rules. Distances are in blocks, time in server ticks. */
public final class Flight {
    public static final int COOLDOWN = 80;
    public static final int WINDOW = 240;
    public static final int SLOW_FALL = 65;
    public static final int RANGE = 36;

    public record Anchor(String dimension, double x, double y, double z, int tick) {}
    public record Motion(double x, double y, double z) {}
    public enum Check { OK, MISSING, EXPIRED, WORLD, DISTANCE, OBSTRUCTED }

    public static Motion launch(float yaw, float pitch) {
        double heading = Math.toRadians(yaw);
        double lift = Math.clamp(-pitch / 90.0, 0.0, 1.0);
        double speed = 1.45 - lift * 0.45;
        return new Motion(-Math.sin(heading) * speed, 0.62 + 0.43 * lift, Math.cos(heading) * speed);
    }

    public static Check check(Anchor a, String world, double x, double y, double z, int now, boolean clear) {
        if (a == null) return Check.MISSING;
        if (now - a.tick() >= WINDOW || now - a.tick() < 0) return Check.EXPIRED;
        if (!world.equals(a.dimension())) return Check.WORLD;
        double dx = x - a.x(), dy = y - a.y(), dz = z - a.z();
        if (dx * dx + dy * dy + dz * dz > RANGE * RANGE) return Check.DISTANCE;
        return clear ? Check.OK : Check.OBSTRUCTED;
    }

    private Flight() {}
}
