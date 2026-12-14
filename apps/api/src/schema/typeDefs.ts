const common = `
 recipientName: String!
 senderName: String!
 template: String!
 customMessage: String!
 theme: String!
 music: String!
 age: Int
 nickname: String
 eventTitle:String
 eventTime:String
 venue:String
 question: String
`;
export const typeDefs = `
 scalar Date
 type User {id: ID! email: String! username: String! displayName: String!}
 type Photo {src:String! caption:String!}
 input PhotoInput {src:String! caption:String!}
 type Story {
  ${common}
  photos:[Photo!]!
 }
 type Proposal {
  ${common}
  id: ID!
  photoData: String
  photos:[Photo!]!
  viewCount:Int!
  accepted:Boolean!
  shareUnlocked:Boolean!
  createdAt: Date!
  response:String
  publicId:String
  checkoutStarted:Boolean!
 }
 input ProposalInput {
  ${common}
  photos:[PhotoInput!]!
 }
 type Checkout {
  orderId:String!
  amount:Int!
  currency:String!
  key:String!
  published:Boolean!
 }
 type Query {
   hello:String!
   me:User
   getProposal(id:ID!):Proposal
   story(id:ID!):Story
   myStories(before:ID):[Proposal!]!
   myStory(id:ID!):Proposal
 }
 type Mutation {
   saveStory(id:ID, input:ProposalInput!):Proposal!
   deleteDraft(id:ID!):Boolean!
   createOrder(id:ID!):Checkout!
   verifyPayment(id:ID!, orderId:String!, paymentId:String!, signature:String!):Proposal!
   respond(id:ID!, yes:Boolean!, replyId:ID!):Boolean!
   recordView(id:ID!, visit:String!):Boolean!
   acceptProposal(id:ID!):Proposal!
   incrementViewCount(id:ID!):Proposal!
 }
`;
