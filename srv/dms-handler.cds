service DMSTestService {
    // Unbound action to trigger your custom logic in .js
    function folderCreation(folderName: String)     returns String;

    function downloadFile()                         returns String;

    action   uploadAttachment(repositoryId: String,
                              folderName: String,
                              fileName: String,
                              mediaType: String,
                              content: LargeString) returns String;

// action   createDocument(fileName: String,
//                         fileContent: LargeBinary,
//                         folderName: String) returns String;
}
