import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";


export const client = new ApolloClient({
  link: new HttpLink({ uri: "https://tmdb.sandbox.zoosh.ie/graphql" }),
  cache: new InMemoryCache(),
});