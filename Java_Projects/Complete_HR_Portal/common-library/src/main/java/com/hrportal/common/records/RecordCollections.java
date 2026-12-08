package com.hrportal.common.records;

import java.util.List;

/** Implemented by a service's configuration bean to register its collections with the generic record API. */
public interface RecordCollections {
    List<CollectionDef> collections();
}
