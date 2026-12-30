import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.io.File;

/** Original 24 pixel feather palette. Run with java tools/PlumeArt.java. */
class PlumeArt {
    static final String[] pixels = {
        "...................xxx..",
        ".................xxffx..",
        "...............xxfrrrx..",
        "..............xfrrooxx..",
        "............xxlrroggx...",
        "...........xllttglltx...",
        "..........xllttglltbx...",
        "..........xlttgttbbx....",
        "........x.xttglltbx.....",
        ".......xlxttgttbbx......",
        "......xllttgttbx..x.....",
        "......xltagttttbbx......",
        ".....xlttgttbbbx........",
        ".....xttagabbxx.........",
        "....xttagbbxx...........",
        "....xbagbxx.............",
        "....xagbx...............",
        "...xogxx................",
        "..xogx..................",
        "..xgx...................",
        "..xx....................",
        "........................",
        "........................",
        "........................"
    };
    public static void main(String[] args) throws Exception {
        String keys = "xfromgltba";
        int[] palette = {0x10243b,0xffb983,0xf04355,0xf58a3a,0xffb33d,0xffec8b,0x9cffe0,0x27dfac,0x116381,0x009792};
        BufferedImage image = new BufferedImage(24,24,BufferedImage.TYPE_INT_ARGB);
        for (int y=0;y<24;y++) for(int x=0;x<24;x++) {
            int k=keys.indexOf(pixels[y].charAt(x));
            if(k>=0) image.setRGB(x,y,0xff000000|palette[k]);
        }
        String root="src/main/resources/assets/quetzal_echo/";
        new File(root+"textures/item").mkdirs();
        new File("demo/public").mkdirs();
        BufferedImage texture = new BufferedImage(32,32,BufferedImage.TYPE_INT_ARGB);
        for(int x=0;x<24;x++) for(int y=0;y<24;y++) texture.setRGB(x+4,y+4,image.getRGB(x,y));
        ImageIO.write(texture,"png",new File(root+"textures/item/plume.png"));
        BufferedImage icon = new BufferedImage(96,96,BufferedImage.TYPE_INT_ARGB);
        for(int x=0;x<96;x++) for(int y=0;y<96;y++) icon.setRGB(x,y,image.getRGB(x/4,y/4));
        ImageIO.write(icon,"png",new File(root+"icon.png"));
        ImageIO.write(icon,"png",new File("demo/public/plume.png"));
    }
}
