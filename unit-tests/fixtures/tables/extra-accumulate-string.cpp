#include <iostream>
#include <string>
#include <vector>
#include <numeric>
using namespace std;

int main(){vector<string> a={"a","b","c"};string initial="";cout<<accumulate(a.begin(),a.end(),initial);return 0;}
