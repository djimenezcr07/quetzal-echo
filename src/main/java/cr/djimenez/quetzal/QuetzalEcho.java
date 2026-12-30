package cr.djimenez.quetzal;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.WeakHashMap;
import net.fabricmc.api.ModInitializer;
import net.fabricmc.fabric.api.itemgroup.v1.ItemGroupEvents;
import net.minecraft.item.ItemGroups;
import net.minecraft.block.BlockState;
import net.minecraft.block.Blocks;
import net.minecraft.entity.effect.StatusEffectInstance;
import net.minecraft.entity.effect.StatusEffects;
import net.minecraft.entity.player.PlayerEntity;
import net.minecraft.item.Item;
import net.minecraft.item.ItemStack;
import net.minecraft.item.tooltip.TooltipType;
import net.minecraft.particle.ParticleTypes;
import net.minecraft.registry.Registries;
import net.minecraft.registry.Registry;
import net.minecraft.server.network.ServerPlayerEntity;
import net.minecraft.server.world.ServerWorld;
import net.minecraft.sound.SoundCategory;
import net.minecraft.sound.SoundEvents;
import net.minecraft.text.Text;
import net.minecraft.util.Formatting;
import net.minecraft.util.Hand;
import net.minecraft.util.Identifier;
import net.minecraft.util.Rarity;
import net.minecraft.util.TypedActionResult;
import net.minecraft.util.math.BlockPos;
import net.minecraft.util.math.Direction;
import net.minecraft.util.math.Vec3d;
import net.minecraft.world.World;

public final class QuetzalEcho implements ModInitializer {
    @Override public void onInitialize() {
        var plume = Registry.register(Registries.ITEM, Identifier.of("quetzal_echo", "plume"), new Plume());
        ItemGroupEvents.modifyEntriesEvent(ItemGroups.TOOLS).register(entries -> entries.add(plume));
        org.slf4j.LoggerFactory.getLogger("quetzal_echo").info("Registered {}", Registries.ITEM.getId(plume));
    }

    static final class Plume extends Item {
        // Server-only, scoped to a live player, independent of item swapping or duplication.
        private final Map<ServerPlayerEntity, Flight.Anchor> echoes = new WeakHashMap<>();
        private final Map<ServerPlayerEntity, Integer> lastUse = new WeakHashMap<>();

        Plume() {
            super(new Settings().maxCount(1).rarity(Rarity.RARE));
        }

        @Override public void appendTooltip(ItemStack stack, TooltipContext context, List<Text> lines, TooltipType type) {
            lines.add(Text.translatable("quetzal_echo.launch").formatted(Formatting.AQUA));
            lines.add(Text.translatable("quetzal_echo.return", Flight.WINDOW / 20, Flight.RANGE).formatted(Formatting.GOLD));
        }

        @Override public TypedActionResult<ItemStack> use(World world, PlayerEntity player, Hand hand) {
            ItemStack item = player.getStackInHand(hand);
            if (!(world instanceof ServerWorld level) || !(player instanceof ServerPlayerEntity p))
                return TypedActionResult.success(item);
            if (p.hasVehicle() || p.isSleeping() || p.isFallFlying() || p.isSwimming() || !p.isAlive())
                return reject(p, item, "stance");
            int now = level.getServer().getTicks();
            String dimension = level.getRegistryKey().getValue().toString();
            if (p.isSneaking()) {
                Flight.Anchor a = echoes.get(p);
                Flight.Check check = Flight.check(a, dimension, p.getX(), p.getY(), p.getZ(), now, true);
                if (check != Flight.Check.OK) {
                    if (check == Flight.Check.EXPIRED || check == Flight.Check.WORLD) echoes.remove(p);
                    return reject(p, item, check.name().toLowerCase(Locale.ROOT));
                }
                Vec3d target = new Vec3d(a.x(), a.y(), a.z());
                if (!safe(level, p, target)) return reject(p, item, "obstructed");
                echoes.remove(p);
                burst(level, p.getPos());
                p.requestTeleport(a.x(), a.y(), a.z());
                p.setVelocity(Vec3d.ZERO);
                p.velocityModified = true;
                p.fallDistance = 0;
                burst(level, target);
                p.sendMessage(Text.translatable("quetzal_echo.home").formatted(Formatting.AQUA), true);
            } else {
                int remaining = Flight.COOLDOWN - (now - lastUse.getOrDefault(p, now - Flight.COOLDOWN));
                if (remaining > 0) return reject(p, item, "wait", (remaining + 19) / 20);
                if (!p.isOnGround() || !safe(level, p, p.getPos())) return reject(p, item, "ground");
                lastUse.put(p, now);
                echoes.put(p, new Flight.Anchor(dimension, p.getX(), p.getY(), p.getZ(), now));
                Flight.Motion motion = Flight.launch(p.getYaw(), p.getPitch());
                p.setVelocity(motion.x(), motion.y(), motion.z());
                p.velocityModified = true;
                p.addStatusEffect(new StatusEffectInstance(StatusEffects.SLOW_FALLING, Flight.SLOW_FALL, 0));
                burst(level, p.getPos());
                p.sendMessage(Text.translatable("quetzal_echo.active", Flight.WINDOW / 20).formatted(Formatting.GREEN), true);
            }
            return TypedActionResult.consume(item);
        }

        private static boolean safe(ServerWorld w, ServerPlayerEntity p, Vec3d dest) {
            BlockPos feet = BlockPos.ofFloored(dest);
            if (!w.isChunkLoaded(feet) || !w.getWorldBorder().contains(feet) || !w.isInBuildLimit(feet.up())) return false;
            BlockPos below = feet.down();
            BlockState floor = w.getBlockState(below);
            if (!floor.isSideSolidFullSquare(w, below, Direction.UP) || floor.isOf(Blocks.MAGMA_BLOCK)
                    || floor.isOf(Blocks.CACTUS) || !floor.getFluidState().isEmpty()) return false;
            // Check standing height even when the returning player is crouching.
            var box = new net.minecraft.util.math.Box(dest.x - 0.3, dest.y, dest.z - 0.3,
                    dest.x + 0.3, dest.y + 1.8, dest.z + 0.3);
            if (!w.isSpaceEmpty(p, box) || !w.getWorldBorder().contains(box)) return false;
            for (BlockPos pos : BlockPos.iterate(BlockPos.ofFloored(box.minX, box.minY, box.minZ),
                    BlockPos.ofFloored(box.maxX, box.maxY, box.maxZ))) {
                if (!w.isChunkLoaded(pos) || !w.isAir(pos)) return false;
            }
            return true;
        }

        private static void burst(ServerWorld level, Vec3d point) {
            level.spawnParticles(ParticleTypes.HAPPY_VILLAGER, point.x, point.y + 0.7, point.z, 24, 0.45, 0.6, 0.45, 0.06);
            level.spawnParticles(ParticleTypes.END_ROD, point.x, point.y + 0.5, point.z, 14, 0.25, 0.35, 0.25, 0.08);
            level.playSound(null, BlockPos.ofFloored(point), SoundEvents.ENTITY_ALLAY_ITEM_GIVEN,
                    SoundCategory.PLAYERS, 0.8f, 1.4f);
        }

        private static TypedActionResult<ItemStack> reject(ServerPlayerEntity p, ItemStack item, String key, Object... args) {
            p.sendMessage(Text.translatable("quetzal_echo." + key, args).formatted(Formatting.YELLOW), true);
            return TypedActionResult.fail(item);
        }
    }
}
