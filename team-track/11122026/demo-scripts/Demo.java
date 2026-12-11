import com.rcx.events.kafka.KafkaPublisher;
import com.rcx.events.mongo.model.OplogDocument;
import com.rcx.events.outpost.OutpostPublisherService;
import com.rcx.events.properties.MessageOperation;
import com.rcx.events.properties.OutpostProperties;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;

public class Demo {
  public static void main(String[] args) throws Exception {
    OutpostProperties props = new OutpostProperties();
    props.setEnabled(true);
    props.setBaseUrl("http://localhost:3333");
    props.setApiKey("rcx-local-dev-api-key-2026");
    props.setTenantIdField("programId");
    MessageOperation mapping = new MessageOperation();
    mapping.setNs("members"); mapping.setOp("i"); mapping.setTopicName("member.created");
    props.setTopicMap(Arrays.asList(mapping));

    OutpostPublisherService outpostService = new OutpostPublisherService(props);
    KafkaPublisher publisher = new KafkaPublisher("host1", "checkpoint", "1", "consumer1");
    setField(publisher, "outpostProperties", props);
    setField(publisher, "outpostPublisherService", outpostService);

    OplogDocument mongoChange = new OplogDocument();
    mongoChange.setNs("rcxdb.members");
    mongoChange.setOp("i");
    Map<String, Object> doc = new LinkedHashMap<>();
    doc.put("programId", "acme-rewards");
    doc.put("memberId", "mbr_" + System.currentTimeMillis());
    doc.put("name", "Jordan Lee");
    doc.put("email", "jordan.lee@example.com");
    mongoChange.setO(doc);

    System.out.println(">>> Simulating MongoDB insert: " + doc);
    Method m = KafkaPublisher.class.getDeclaredMethod("forwardToOutpostIfConfigured", OplogDocument.class);
    m.setAccessible(true);
    m.invoke(publisher, mongoChange);
    Thread.sleep(3000);
    System.out.println(">>> Done — check the receiver logs now.");
  }
  private static void setField(Object t, String n, Object v) throws Exception {
    Field f = t.getClass().getDeclaredField(n); f.setAccessible(true); f.set(t, v);
  }
}
